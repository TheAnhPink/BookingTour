package iuh.fit.backend.controller.publics;

import iuh.fit.backend.dto.request.DatTourRequest;
import iuh.fit.backend.dto.response.DatTourResponse;
import iuh.fit.backend.service.DatTourService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/dat-tour")
@RequiredArgsConstructor
public class PublicBookingController {

    private final DatTourService datTourService;

    @PostMapping
    public ResponseEntity<DatTourResponse> datTourPublic(@RequestBody DatTourRequest request) {
        return ResponseEntity.ok(datTourService.datTourPublic(request));
    }
}