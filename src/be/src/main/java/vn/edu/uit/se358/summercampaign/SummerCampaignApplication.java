package vn.edu.uit.se358.summercampaign;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@SpringBootApplication
@EnableTransactionManagement
public class SummerCampaignApplication {
    public static void main(String[] args) {
        SpringApplication.run(SummerCampaignApplication.class, args);
    }
}
