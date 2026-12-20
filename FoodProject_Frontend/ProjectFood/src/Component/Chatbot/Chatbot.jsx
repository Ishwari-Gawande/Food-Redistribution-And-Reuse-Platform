
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./Chatbot.css";

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! 👋 Welcome to Beyond Ways. How can I help you today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Reference for automatic scrolling
  const messagesEndRef = useRef(null);

  // Automatically scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Send message to Spring Boot backend
  const sendMessage = async (messageText) => {
    const message = messageText.trim();

    if (!message || loading) return;

    if (message.length > 1000) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Please enter a message containing no more than 1000 characters.",
        },
      ]);
      return;
    }

    // Display user message
    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        text: message,
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:8080/food/api/chat",
        {
          message: message,
        }
      );

      // Display chatbot response
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: response.data?.reply ||
            "Sorry, I couldn't generate a response. Please try again.",
        },
      ]);

    } catch (error) {
      console.error("Chatbot error:", error);

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Sorry, I'm unable to connect to the server right now. Please try again later.",
        },
      ]);

    } finally {
      setLoading(false);
    }
  };

  // Handle input submission
  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  // Handle quick questions
  const handleQuickQuestion = (question) => {
    sendMessage(question);
  };

  return (

  );
}

export default Chatbot;
