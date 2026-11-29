import { createInterface } from "node:readline/promises";

// Налаштування API
const API_URL = "http://localhost:11434/api/chat";
const MODEL = "qwen2.5:1.5b";

// Налаштування генерації
let temperature = 0.2;

// Системна інструкція
const SYSTEM_PROMPT = `
  Ти — корисний AI-помічник.

  Правила:
  1. Відповідай українською мовою.
  2. Враховуй попередні повідомлення користувача.
  3. Використовуй факти з історії розмови.
  4. Не повторюй запитання користувача.
  5. Відповідай коротко та конкретно.
  6. Якщо не знаєш відповіді, скажи про це.
`;

// Історія розмови
const messages = [
  {
    role: "system",
    content: SYSTEM_PROMPT,
  },
];

// Інтерфейс введення з клавіатури
const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Функція звернення до AI
async function askAI(prompt) {
  // Формуємо новий масив повідомлень
  const requestMessages = [
    ...messages,
    {
      role: "user",
      content: prompt,
    },
  ];
  console.log(JSON.stringify(requestMessages, null, 2));
  // Надсилаємо запит до Ollama
  const response = await fetch(API_URL, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      model: MODEL,
      messages: requestMessages,
      stream: false,

      options: {
        temperature: temperature,
      },
    }),
  });

  // Перевіряємо HTTP-статус
  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }

  // Отримуємо JSON-відповідь
  const data = await response.json();

  const answer = data.message?.content;

  if (typeof answer !== "string") {
    throw new Error("Некоректна відповідь AI");
  }

  // Зберігаємо запитання та відповідь
  messages.push(
    {
      role: "user",
      content: prompt,
    },
    {
      role: "assistant",
      content: answer,
    }
  );

  return answer;
}

// Головна функція програми
async function main() {
  console.log("=== МІЙ AI-ПОМІЧНИК ===");
  console.log(`Модель: ${MODEL}`);
  console.log("/exit — вихід");
  console.log("/clear — очищення історії");
  console.log("/history — перегляд історії");
  console.log("/temp 0.5 — зміна temperature");

  try {
    while (true) {
      const prompt = (await rl.question("\nВи: ")).trim();

      // Ігноруємо порожні повідомлення
      if (!prompt) {
        continue;
      }

      // Вихід із програми
      if (prompt === "/exit") {
        break;
      }
      // Очищення історії
      if (prompt === "/clear") {
        messages.splice(1);
        console.log("Історію очищено.");

        continue;
      }

      // Перегляд історії
      if (prompt === "/history") {
        console.table(messages.slice(1));

        continue;
      }

      // Зміна temperature
      if (prompt.startsWith("/temp ")) {
        const value = Number(prompt.slice(6));

        if (Number.isFinite(value) && value >= 0 && value <= 2) {
          temperature = value;

          console.log(`Temperature: ${temperature}`);
        } else {
          console.log("Введіть число від 0 до 2");
        }

        continue;
      }

      // Отримання відповіді AI
      try {
        console.log("AI генерує відповідь...");

        const answer = await askAI(prompt);

        console.log(`\nAI: ${answer}`);
      } catch (error) {
        console.error("Помилка:", error.message);
      }
    }
  } finally {
    rl.close();
    console.log("Програму завершено.");
  }
}

// Запуск програми
main().catch(console.error);
