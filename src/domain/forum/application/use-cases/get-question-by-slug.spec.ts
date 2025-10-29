import { InMemoryQuestionRepository } from "@/test/repositories/in-memory-questions-repository"
import { GetQuestionBySlugUseCase } from "./get-question-by-slug"
import { makeQuestion } from "@/test/factories/make-question"
import { Slug } from "../../enterprise/entities/value-objects/slug"
import { InMemoryQuestionAttachmentsRepository } from "@/test/repositories/in-memory-question-attachments-repository"

describe('Get Question By Slug', () => {
  let inMemoryQuestionAttachmentRepository: InMemoryQuestionAttachmentsRepository
  let inMemoryQuestionRepository: InMemoryQuestionRepository
  let sut: GetQuestionBySlugUseCase

  beforeEach(() => {
    inMemoryQuestionAttachmentRepository = new InMemoryQuestionAttachmentsRepository()
    inMemoryQuestionRepository = new InMemoryQuestionRepository(inMemoryQuestionAttachmentRepository)
    sut = new GetQuestionBySlugUseCase(inMemoryQuestionRepository)
  })

  it('should be able get question by slug', async () => {
    const newQuestion = makeQuestion({
      slug: Slug.create('example-question')
    })

    await inMemoryQuestionRepository.create(newQuestion)
    
    const result = await sut.execute({
      slug: newQuestion.slug.value
    })

    expect(result.value).toMatchObject({
      question: expect.objectContaining({
        title: newQuestion.title
      })
    })
  })
})