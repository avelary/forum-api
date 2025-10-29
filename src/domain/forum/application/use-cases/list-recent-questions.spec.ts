import { InMemoryQuestionRepository } from "@/test/repositories/in-memory-questions-repository"
import { makeQuestion } from "@/test/factories/make-question"
import { ListRecentQuestionsUseCase } from "./list-recent-questions"
import { InMemoryQuestionAttachmentsRepository } from "@/test/repositories/in-memory-question-attachments-repository"

describe('List Recent Questions', () => {
  let inMemoryQuestionAttachmentRepository: InMemoryQuestionAttachmentsRepository
  let inMemoryQuestionRepository: InMemoryQuestionRepository
  let sut: ListRecentQuestionsUseCase

  beforeEach(() => {
    inMemoryQuestionAttachmentRepository = new InMemoryQuestionAttachmentsRepository()
    inMemoryQuestionRepository = new InMemoryQuestionRepository(inMemoryQuestionAttachmentRepository)
    sut = new ListRecentQuestionsUseCase(inMemoryQuestionRepository)
  })

  it('should be able list recent questions', async () => {
    await inMemoryQuestionRepository.create(makeQuestion({ createdAt: new Date(2022, 0, 20)}))
    await inMemoryQuestionRepository.create(makeQuestion({ createdAt: new Date(2022, 0, 18)}))
    await inMemoryQuestionRepository.create(makeQuestion({ createdAt: new Date(2022, 0, 23)}))
  
    const result = await sut.execute({
      page: 1
    })

  expect(result.value?.questions).toEqual([
    expect.objectContaining({ createdAt: new Date(2022, 0, 23) }),
    expect.objectContaining({ createdAt: new Date(2022, 0, 20) }),
    expect.objectContaining({ createdAt: new Date(2022, 0, 18) })
  ])
  })

  it('should be able list paginated recent questions', async () => {
    for(let i = 1; i <= 22; i++) {
       await inMemoryQuestionRepository.create(makeQuestion())
    }
    
    const result = await sut.execute({
      page: 2
    })

    expect(result.value?.questions).toHaveLength(2)
  })
})