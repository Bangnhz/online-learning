package vn.learnhub.learning.repository;

import java.util.UUID;

import vn.learnhub.learning.entity.Note;
import vn.learnhub.support.ResourceRepository;

public interface NoteRepository extends ResourceRepository<Note, UUID> {}
