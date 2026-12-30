package vn.learnhub.assessment.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("postgres")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class AssessmentEntityIT {

    private static final UUID STUDENT = UUID.fromString("00000000-0000-4000-8000-000000000001");

    @Autowired
    private TestEntityManager em;

    @Test
    void storesQuizChoicesSubmissionAndAnswer() {
        Assessment quiz = new Assessment();
        quiz.setCourseId("react");
        quiz.setTitle("Quiz");
        quiz.setKind(AssessmentKind.QUIZ);
        em.persistAndFlush(quiz);

        Question question = new Question();
        question.setAssessmentId(quiz.getId());
        question.setPosition(1);
        question.setPrompt("Question 1");
        em.persistAndFlush(question);

        Choice choice = new Choice();
        choice.setQuestionId(question.getId());
        choice.setLabel("A");
        choice.setCorrect(true);
        em.persistAndFlush(choice);

        Submission submission = new Submission();
        submission.setAssessmentId(quiz.getId());
        submission.setStudentId(STUDENT);
        submission.setScorePercent(new BigDecimal("87.50"));
        em.persistAndFlush(submission);

        AnswerId id = new AnswerId(submission.getId(), question.getId());
        Answer answer = new Answer(id);
        answer.setChoiceId(choice.getId());
        em.persistAndFlush(answer);
        em.clear();

        assertThat(em.find(Assessment.class, quiz.getId()).getKind()).isEqualTo(AssessmentKind.QUIZ);
        assertThat(em.find(Question.class, question.getId()).getPosition()).isEqualTo(1);
        assertThat(em.find(Choice.class, choice.getId()).isCorrect()).isTrue();
        assertThat(em.find(Submission.class, submission.getId()).getScorePercent()).isEqualByComparingTo("87.50");
        assertThat(em.find(Answer.class, id).getChoiceId()).isEqualTo(choice.getId());
    }
}
