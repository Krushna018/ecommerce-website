const { Chat } = require('@ai-sdk/react');
const chat = new Chat({
  api: 'http://localhost:3000/api/chat',
  fetch: async () => {
    console.log("fetch called");
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('0:"hello"\n'));
        controller.close();
      }
    });
    return { ok: true, body: stream };
  }
});
chat.sendMessage({ role: 'user', content: 'test' });
setTimeout(() => console.log(chat.messages), 1000);
