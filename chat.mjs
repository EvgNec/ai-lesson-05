import { createInterface } from "node:readline/promises";

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

const name = await rl.question("Введіть ваше ім'я: ");

console.log(`Привіт, ${name}!`);

rl.close();
