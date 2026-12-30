package vn.learnhub.assessment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "answers", schema = "lh_assessment")
public class Answer {

    @EmbeddedId
    private AnswerId id;

    @Column(name = "choice_id", nullable = false)
    private UUID choiceId;

    protected Answer() {
    }

    public Answer(AnswerId id) {
        this.id = id;
    }

    public AnswerId getId() {
        return id;
    }

    public UUID getChoiceId() {
        return choiceId;
    }

    public void setChoiceId(UUID choiceId) {
        this.choiceId = choiceId;
    }
}
