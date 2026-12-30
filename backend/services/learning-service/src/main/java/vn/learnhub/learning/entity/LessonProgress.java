package vn.learnhub.learning.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "lesson_progress", schema = "lh_learning")
public class LessonProgress {

    @EmbeddedId
    private LessonProgressId id;

    @Column(name = "playback_seconds", nullable = false)
    private int playbackSeconds;

    @Column(name = "last_accessed_at", nullable = false)
    private Instant lastAccessedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    protected LessonProgress() {
    }

    public LessonProgress(LessonProgressId id) {
        this.id = id;
    }

    @PrePersist
    private void initializeLastAccessTime() {
        if (lastAccessedAt == null) {
            lastAccessedAt = Instant.now();
        }
    }

    public LessonProgressId getId() {
        return id;
    }

    public int getPlaybackSeconds() {
        return playbackSeconds;
    }

    public void setPlaybackSeconds(int playbackSeconds) {
        this.playbackSeconds = playbackSeconds;
    }

    public Instant getLastAccessedAt() {
        return lastAccessedAt;
    }

    public void setLastAccessedAt(Instant lastAccessedAt) {
        this.lastAccessedAt = lastAccessedAt;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(Instant completedAt) {
        this.completedAt = completedAt;
    }
}
