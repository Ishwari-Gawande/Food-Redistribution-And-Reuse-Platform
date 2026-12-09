package com.food.controller;

import org.springframework.web.bind.annotation.*;

import com.food.DTO.ChatRequest;
import com.food.DTO.ChatResponse;
import com.food.service.ChatService;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "http://localhost:5173")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

}
