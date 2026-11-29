import { createInterface } from "node:readline/promises";

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

try {
  while (true) {
    const question = await rl.question("Ви: ");

    if (question === "/exit") {
      break;
    }

    console.log("Ви написали:", question);
  }
} finally {
  rl.close();
}

console.log("Програму завершено.");
