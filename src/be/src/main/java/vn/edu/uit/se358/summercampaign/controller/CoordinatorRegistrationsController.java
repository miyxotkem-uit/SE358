package vn.edu.uit.se358.summercampaign.controller;

import java.util.UUID;
import org.springframework.web.bind.annotation.*;
import vn.edu.uit.se358.summercampaign.service.CoordinatorRegistrationsService;

@RestController
@RequestMapping("/api/v1/coordinator/campaigns")
public class CoordinatorRegistrationsController {
    private final CoordinatorRegistrationsService registrations;

    public CoordinatorRegistrationsController(CoordinatorRegistrationsService registrations) {
        this.registrations = registrations;
    }

    @GetMapping("/{id}/registrations")
    public CoordinatorRegistrationsService.RegistrationList list(
            @PathVariable UUID id, @RequestParam(required = false) UUID shiftId) {
        return registrations.list(id, shiftId);
    }
}
