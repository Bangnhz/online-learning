CREATE SCHEMA lh_learning;
CREATE SCHEMA lh_live;
CREATE SCHEMA lh_assessment;
CREATE SCHEMA lh_certificates;
CREATE SCHEMA lh_notifications;
CREATE SCHEMA lh_analytics;

CREATE TABLE lh_learning.lesson_progress (
  enrollment_id uuid REFERENCES lh_enrollment.enrollments,
  lesson_id uuid REFERENCES lh_catalog.lessons,
  playback_seconds integer NOT NULL DEFAULT 0 CHECK (playback_seconds >= 0),
  last_accessed_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  PRIMARY KEY (enrollment_id, lesson_id)
);

CREATE TABLE lh_learning.notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id uuid NOT NULL REFERENCES lh_enrollment.enrollments,
  lesson_id uuid NOT NULL REFERENCES lh_catalog.lessons,
  playback_seconds integer NOT NULL DEFAULT 0 CHECK (playback_seconds >= 0),
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX lesson_notes ON lh_learning.notes (enrollment_id, lesson_id);

CREATE TABLE lh_live.classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id uuid NOT NULL REFERENCES lh_users.instructors,
  course_id text REFERENCES lh_catalog.courses,
  title text NOT NULL,
  capacity integer NOT NULL CHECK (capacity > 0),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed','cancelled','completed'))
);
CREATE INDEX instructor_classes ON lh_live.classes (instructor_id, status);

CREATE TABLE lh_live.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES lh_live.classes,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL CHECK (ends_at > starts_at),
  meeting_url text,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','live','ended','cancelled')),
  UNIQUE (class_id, starts_at)
);
CREATE INDEX session_calendar ON lh_live.sessions (starts_at);

CREATE TABLE lh_live.registrations (
  class_id uuid REFERENCES lh_live.classes,
  student_id uuid REFERENCES lh_users.profiles,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','waitlisted','cancelled')),
  registered_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (class_id, student_id)
);
CREATE INDEX student_classes ON lh_live.registrations (student_id, status);

-- Bài tập tự luận và bài trắc nghiệm dùng chung thời hạn và bảng lượt nộp.
CREATE TABLE lh_assessment.assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id text NOT NULL REFERENCES lh_catalog.courses,
  kind text NOT NULL CHECK (kind IN ('assignment','quiz')),
  title text NOT NULL,
  instructions text,
  duration_minutes integer CHECK (duration_minutes > 0),
  deadline timestamptz
);
CREATE INDEX course_assessments ON lh_assessment.assessments (course_id);

CREATE TABLE lh_assessment.questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id uuid NOT NULL REFERENCES lh_assessment.assessments ON DELETE CASCADE,
  position integer NOT NULL CHECK (position > 0),
  prompt text NOT NULL,
  UNIQUE (assessment_id, position)
);

CREATE TABLE lh_assessment.choices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES lh_assessment.questions ON DELETE CASCADE,
  label text NOT NULL,
  is_correct boolean NOT NULL DEFAULT false,
  UNIQUE (question_id, id)
);

CREATE TABLE lh_assessment.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id uuid NOT NULL REFERENCES lh_assessment.assessments,
  student_id uuid NOT NULL REFERENCES lh_users.profiles,
  attempt integer NOT NULL DEFAULT 1 CHECK (attempt > 0),
  file_url text,
  body text,
  submitted_at timestamptz,
  score_percent numeric(5,2) CHECK (score_percent BETWEEN 0 AND 100),
  feedback text,
  UNIQUE (assessment_id, student_id, attempt)
);
CREATE INDEX student_submissions ON lh_assessment.submissions (student_id, submitted_at DESC);

CREATE TABLE lh_assessment.answers (
  submission_id uuid REFERENCES lh_assessment.submissions ON DELETE CASCADE,
  question_id uuid,
  choice_id uuid NOT NULL,
  PRIMARY KEY (submission_id, question_id),
  FOREIGN KEY (question_id, choice_id) REFERENCES lh_assessment.choices (question_id, id)
);

CREATE TABLE lh_certificates.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id uuid NOT NULL UNIQUE REFERENCES lh_enrollment.enrollments,
  code text NOT NULL UNIQUE,
  file_url text,
  issued_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz CHECK (revoked_at >= issued_at)
);

CREATE TABLE lh_notifications.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id uuid NOT NULL REFERENCES lh_users.profiles,
  title text NOT NULL,
  body text NOT NULL,
  action_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz
);
CREATE INDEX user_notifications ON lh_notifications.notifications (recipient_id, created_at DESC);

-- Nơi lưu kết quả thống kê của service sau này, không tự tính bằng trigger.
CREATE TABLE lh_analytics.course_daily (
  report_date date,
  course_id text REFERENCES lh_catalog.courses,
  gross_vnd bigint NOT NULL DEFAULT 0 CHECK (gross_vnd >= 0),
  refunded_vnd bigint NOT NULL DEFAULT 0 CHECK (refunded_vnd >= 0),
  new_students integer NOT NULL DEFAULT 0 CHECK (new_students >= 0),
  completed_students integer NOT NULL DEFAULT 0 CHECK (completed_students >= 0),
  average_score_percent numeric(5,2) CHECK (average_score_percent BETWEEN 0 AND 100),
  PRIMARY KEY (report_date, course_id)
);
