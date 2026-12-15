const { spawn, spawnSync } = require("node:child_process");
const http = require("node:http");

const testUri =
  process.env.TEST_MONGODB_URI ??
  "mongodb://127.0.0.1:27017/resolveit_test";
const testDatabaseName = testUri
  .replace(/^mongodb(?:\+srv)?:\/\/[^/]+\//i, "")
  .split(/[/?]/)[0];
if (!testDatabaseName.toLowerCase().endsWith("_test")) {
  console.error(
    "TEST_MONGODB_URI must point to a database whose name ends with '_test'.",
  );
  process.exit(1);
}
const apiUrl = "http://127.0.0.1:5051";
const serverEnv = {
  ...process.env,
  NODE_ENV: "test",
  PORT: "5051",
  CLIENT_ORIGIN: "http://127.0.0.1:5173",
  MONGODB_URI: testUri,
  JWT_SECRET:
    process.env.TEST_JWT_SECRET ??
    "resolveit-integration-test-secret-at-least-32-chars",
  TEST_API_URL: apiUrl,
};

function runDatabaseCommand(command) {
  const result = spawnSync(
    process.execPath,
    ["node_modules/tsx/dist/cli.mjs", "src/scripts/test-db.ts", command],
    {
      cwd: __dirname + "/..",
      env: serverEnv,
      stdio: "inherit",
      encoding: "utf8",
    },
  );
  if (result.status !== 0) {
    throw new Error(
      `Integration database ${command} failed. Verify MongoDB is running and TEST_MONGODB_URI is an isolated database.`,
    );
  }
}

function waitForApi(timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const poll = () => {
      const request = http.get(`${apiUrl}/api/health`, (response) => {
        response.resume();
        if (response.statusCode === 200) {
          resolve();
          return;
        }
        retry();
      });
      request.on("error", retry);
    };
    const retry = () => {
      if (Date.now() - start >= timeoutMs) {
        reject(
          new Error(
            "ResolveIT integration API did not start. Verify MongoDB is running at TEST_MONGODB_URI.",
          ),
        );
        return;
      }
      setTimeout(poll, 250);
    };
    poll();
  });
}

async function main() {
  runDatabaseCommand("reset");
  runDatabaseCommand("seed");

  const server = spawn(
    process.execPath,
    ["node_modules/tsx/dist/cli.mjs", "src/server.ts"],
    {
      cwd: __dirname + "/..",
      env: serverEnv,
      stdio: "inherit",
    },
  );

  let testStatus = 1;
  try {
    await waitForApi();
    const tests = spawnSync(
      process.execPath,
      [
        "node_modules/jest/bin/jest.js",
        "src/app.integration.test.ts",
        "--runInBand",
      ],
      {
        cwd: __dirname + "/..",
        env: serverEnv,
        stdio: "inherit",
      },
    );
    testStatus = tests.status ?? 1;
  } catch (error) {
    console.error(error.message);
  } finally {
    server.kill("SIGTERM");
    runDatabaseCommand("reset");
  }

  process.exit(testStatus);
}

main();
