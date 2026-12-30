package vn.learnhub.liveclass.service;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static vn.learnhub.support.Checks.badRequest;

import vn.learnhub.liveclass.api.LiveSessionRequest;
import vn.learnhub.liveclass.entity.LiveSession;
import vn.learnhub.liveclass.entity.LiveSessionStatus;
import vn.learnhub.liveclass.repository.LiveSessionRepository;
import vn.learnhub.support.CrudService;
import vn.learnhub.support.Filters;
import vn.learnhub.support.PageQuery;
import vn.learnhub.support.PageResult;

@Service
@Profile("postgres")
@Transactional(readOnly = true)
public class LiveSessionService extends CrudService<LiveSession, UUID, LiveSessionRequest> {
    public LiveSessionService(LiveSessionRepository repository) {
        super(repository);
    }

    public PageResult<LiveSession> list(UUID classId, LiveSessionStatus status, PageQuery page) {
        Specification<LiveSession> filter = Filters.<LiveSession>equalTo("classId", classId)
                .and(Filters.equalTo("status", status));
        return PageResult.from(repository.findAll(filter, page.sortedBy("startsAt", "id")));
    }

    @Override
    protected LiveSession newEntity(LiveSessionRequest request) {
        return new LiveSession();
    }

    @Override
    protected void apply(LiveSession entity, LiveSessionRequest request) {
        if (!request.endsAt().isAfter(request.startsAt())) {
            throw badRequest("Thời gian kết thúc phải sau thời gian bắt đầu.");
        }
        if (entity.getClassId() != null && !entity.getClassId().equals(request.classId())) {
            throw badRequest("Không thể thay đổi classId.");
        }
        entity.setClassId(request.classId());
        entity.setStartsAt(request.startsAt());
        entity.setEndsAt(request.endsAt());
        entity.setMeetingUrl(request.meetingUrl());
        if (request.status() != null) entity.setStatus(request.status());
    }
}
