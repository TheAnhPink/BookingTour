package iuh.fit.backend.service.ai;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.stream.Collectors;

@Service
public class AiService {

    private final ChatClient chatClient;

    public AiService(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    public String extractKeywords(String userInput) {
        String prompt = """
                Bạn là trợ lý gợi ý du lịch cho website đặt tour.
                Hãy phân tích cảm xúc, tâm trạng hoặc mong muốn của người dùng: "%s"

                Nhiệm vụ:
                - Trả về từ 2 đến 4 từ khóa hoặc cụm từ ngắn (1-2 từ/mục) bằng tiếng Việt không dấu hoặc có dấu tự nhiên, dễ khớp với tên tour, điểm đến, mô tả hoặc loại tour.
                - Tập trung vào không gian, trải nghiệm hoặc cảm xúc du lịch (ví dụ: biển, núi, yên tĩnh, nghỉ dưỡng, thiên nhiên, văn hóa, ẩm thực, khám phá, lãng mạn, gia đình).
                - Chỉ trả về danh sách các từ khóa cách nhau bởi dấu phẩy (,).
                - Tuyệt đối không giải thích, không đánh số thứ tự, không dùng dấu chấm ở cuối, không thêm lời dẫn.
                """.formatted(userInput.trim());

        try {
            String raw = this.chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            if (raw == null || raw.isBlank()) {
                return "nghỉ dưỡng, thiên nhiên, khám phá";
            }

            // Làm sạch dấu ngoặc/dấu chấm thừa và chuẩn hóa từng từ khóa
            String cleaned = Arrays.stream(raw.replaceAll("[\\r\\n]+", ",").split(","))
                    .map(s -> s.replaceAll("^[\\s\\-•*0-9.()\"']+|[\"'.!?]+$", "").trim().toLowerCase())
                    .filter(s -> !s.isEmpty() && s.length() <= 30)
                    .distinct()
                    .limit(4)
                    .collect(Collectors.joining(","));

            return cleaned.isEmpty() ? "nghỉ dưỡng, thiên nhiên, khám phá" : cleaned;
        } catch (Exception e) {
            e.printStackTrace();
            return "biển, nghỉ dưỡng, thiên nhiên";
        }
    }
}