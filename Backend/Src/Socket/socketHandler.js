const Chat = require("../Models/Chat/Chat");
const { getUserFromToken } = require("../middleware/authMiddleware");

const MAX_MESSAGE_LENGTH = 2000;

const socketHandler = (io) => {
  // Who the user is comes from the token, never from the events they send.
  io.use(async (socket, next) => {
    try {
      const user = await getUserFromToken(socket.handshake.auth?.token);
      if (!user) return next(new Error("Unauthorized"));
      socket.data.user = user;
      next();
    } catch (error) {
      next(error);
    }
  });

  io.on("connection", (socket) => {
    const { user } = socket.data;
    socket.join(`user_${user.id}`);

    socket.on("join_chat", async (conversationId) => {
      try {
        if (await Chat.canRead(conversationId, user)) {
          socket.join(`chat_${Number(conversationId)}`);
        }
      } catch (error) {
        console.error("Socket join_chat error:", error.message);
      }
    });

    socket.on("send_message", async (data) => {
      try {
        const text = String(data?.message_text || "").trim().slice(0, MAX_MESSAGE_LENGTH);
        const conversation = await Chat.findForParticipant(data?.conversation_id, user.id);
        if (!text || !conversation) return;

        const messageId = await Chat.addMessage(conversation.id, user.id, text);
        const receiverId =
          conversation.sender_id === user.id ? conversation.receiver_id : conversation.sender_id;

        io.to(`chat_${conversation.id}`).emit("receive_message", {
          id: messageId,
          conversation_id: conversation.id,
          sender_id: user.id,
          message_text: text,
          created_at: new Date(),
          is_read: false,
        });
        io.to(`user_${receiverId}`).emit("new_notification", {
          type: "new_message",
          conversation_id: conversation.id,
          message_text: text,
        });
      } catch (error) {
        console.error("Socket send_message error:", error.message);
      }
    });

    socket.on("read_messages", async (data) => {
      try {
        const conversation = await Chat.findForParticipant(data?.conversation_id, user.id);
        if (!conversation) return;

        await Chat.markAsRead(conversation.id, user.id);
        const otherId =
          conversation.sender_id === user.id ? conversation.receiver_id : conversation.sender_id;
        io.to(`user_${otherId}`).emit("messages_read", { conversation_id: conversation.id });
      } catch (error) {
        console.error("Socket read_messages error:", error.message);
      }
    });
  });
};

module.exports = socketHandler;
