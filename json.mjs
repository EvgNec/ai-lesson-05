const API_URL = "http://localhost:11434/api/chat";
const MODEL = "qwen2.5:1.5b";

// Опис структури відповіді
const schema = {
  type: "object",

  properties: {
    contract: {
      type: "string",
    },
    part_no: {
      type: "string",
    },
  },

  required: ["contract", "part_no"],

  additionalProperties: false,
};

async function getParameters(prompt) {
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
          content: `
            Витягни код підприємства та код товару.
            Поверни результат у форматі JSON.
            Не змінюй коди.
            Якщо код відсутній, поверни порожній рядок.
          `,
        },
        {
          role: "user",
          content: prompt,
        },
      ],

      format: schema,
      stream: false,

      options: {
        temperature: 0,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }

  const data = await response.json();

  // Перетворюємо відповідь AI на об'єкт
  const result = JSON.parse(data.message.content);

  // Перевіряємо отримані параметри
  if (
    typeof result?.contract !== "string" ||
    typeof result?.part_no !== "string" ||
    !result.contract.trim() ||
    !result.part_no.trim()
  ) {
    throw new Error("Некоректні параметри");
  }

  return result;
}

async function main() {
  const result = await getParameters("Знайди товар AB001 на підприємстві 02");

  console.log(result);

  console.log("Підприємство:", result.contract);
  console.log("Товар:", result.part_no);
}

main().catch(console.error);
