package vn.edu.uit.se358.summercampaign;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.transaction.annotation.EnableTransactionManagement;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@SpringBootApplication
@EnableTransactionManagement
public class SummerCampaignApplication {

    static {
        loadDotEnv();
    }

    public static void main(String[] args) {
        SpringApplication.run(SummerCampaignApplication.class, args);
    }

    /**
     * Tự động nạp các biến cấu hình từ tệp .env vào System Properties trước khi Spring Boot khởi tạo.
     * Tìm kiếm lần lượt tại các thư mục làm việc phổ biến (thư mục hiện tại, src/be, thư mục gốc dự án).
     */
    public static void loadDotEnv() {
        List<Path> candidatePaths = List.of(
            Paths.get(".env"),
            Paths.get("src/be/.env"),
            Paths.get("../.env"),
            Paths.get("../src/be/.env")
        );

        for (Path path : candidatePaths) {
            if (Files.isRegularFile(path)) {
                try {
                    List<String> lines = Files.readAllLines(path);
                    int loadedCount = 0;
                    for (String line : lines) {
                        String trimmed = line.trim();
                        if (trimmed.isEmpty() || trimmed.startsWith("#")) {
                            continue;
                        }
                        int eqIdx = trimmed.indexOf('=');
                        if (eqIdx > 0) {
                            String key = trimmed.substring(0, eqIdx).trim();
                            String value = trimmed.substring(eqIdx + 1).trim();
                            if ((value.startsWith("\"") && value.endsWith("\"")) ||
                                (value.startsWith("'") && value.endsWith("'"))) {
                                value = value.substring(1, value.length() - 1);
                            }
                            // Ưu tiên: nếu biến đã được truyền qua lệnh -D hoặc biến OS thì không ghi đè
                            if (System.getProperty(key) == null && System.getenv(key) == null) {
                                System.setProperty(key, value);
                                loadedCount++;
                            }
                        }
                    }
                    System.out.println(">>> [INFO] Đã tự động nạp " + loadedCount + " biến môi trường từ: " + path.toAbsolutePath());
                    break;
                } catch (IOException e) {
                    System.err.println(">>> [WARN] Không thể đọc tệp .env tại " + path + ": " + e.getMessage());
                }
            }
        }
    }
}
