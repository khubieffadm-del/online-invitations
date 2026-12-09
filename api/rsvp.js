
module.exports = async (req, res) => {
  // Разрешаем только POST-запросы
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Метод не поддерживается"
    });
  }

  try {
    // Получаем данные из формы
    const { name, attendance, guestCount, comment } = req.body || {};

    // Проверяем обязательные поля
    if (!name || !attendance) {
      return res.status(400).json({
        success: false,
        message: "Заполните обязательные поля"
      });
    }

    // Получаем настройки Telegram из Vercel
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      return res.status(500).json({
        success: false,
        message: "Не настроены переменные Telegram"
      });
    }

    // Формируем сообщение
    const text =
      "💌 НОВЫЙ ОТВЕТ НА ПРИГЛАШЕНИЕ\n\n" +
      "👤 Имя: " + name + "\n" +
      "💍 Ответ: " + attendance + "\n" +
      "👥 Гостей: " +
      (attendance === "Приду" ? (guestCount || "1") : "0") + "\n" +
      "📝 Комментарий: " + (comment || "Нет");

    // Отправляем сообщение в Telegram
    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: text
        })
      }
    );

    const result = await telegramResponse.json();

    // Проверяем ответ Telegram
    if (!telegramResponse.ok || !result.ok) {
      console.error("Telegram error:", result);

     return res.status(502).json({
  success: false,
  message: "Telegram: " + (result.description || "Неизвестная ошибка")
});
    }

    // Успешная отправка
    return res.status(200).json({
      success: true,
      message: "Ответ успешно отправлен!"
    });

  } catch (error) {
    console.error("RSVP error:", error);

    return res.status(500).json({
      success: false,
      message: "Ошибка сервера"
    });
  }
};
