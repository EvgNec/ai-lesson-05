import { createInterface } from "node:readline/promises";

// Налаштування AI
const API_URL = "http://localhost:11434/api/chat";
const MODEL = "qwen2.5:1.5b";

// Системний промпт
const SYSTEM_PROMPT = `
  Ти — досвідчений Oracle SQL Developer.
  Відповідай українською мовою.
  Відповідай коротко та конкретно.
  Не вигадуй таблиці та поля.
`;

// Створення інтерфейсу введення
const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Функція звернення до AI
async function askAI(prompt) {
  const response = await fetch(API_URL, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      model: MODEL,

      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: prompt,
        },
      ],

      stream: false,

      options: {
        temperature: 0.2,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }

  const data = await response.json();

  return data.message.content;
}

// Виведення доступних команд
function showHelp() {
  console.log("\nДоступні команди:");
  console.log("/help — список команд");
  console.log("/model — назва моделі");
  console.log("/exit — вихід із програми");
}

// Головна функція
async function main() {
  console.log("=== MY AI ASSISTANT ===");

  showHelp();

  try {
    // Нескінченний цикл
    while (true) {
      const question = (await rl.question("\nВи: ")).trim();

      // Пропускаємо порожні повідомлення
      if (!question) {
        continue;
      }

      // Вихід із програми
      if (question === "/exit") {
        break;
      }

      // Виведення доступних команд
      if (question === "/help") {
        showHelp();
        continue;
      }

      // Інформація про модель
      if (question === "/model") {
        console.log("Поточна модель:", MODEL);
        continue;
      }

      // Перевірка невідомих команд
      if (question.startsWith("/")) {
        console.log("Невідома команда. Введіть /help.");
        continue;
      }

      // Надсилання запиту до AI
      try {
        console.log("AI генерує відповідь...");

        const answer = await askAI(question);

        console.log("\nAI:", answer);
      } catch (error) {
        console.error("Помилка AI:", error.message);
      }
    }
  } finally {
    rl.close();
  }

  console.log("Програму завершено.");
}

// Запуск програми
main().catch(console.error);
