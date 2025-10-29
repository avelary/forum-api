import { InMemoryAnswerRepository } from "@/test/repositories/in-memory-answers-repository"
import { makeAnswer } from "@/test/factories/make-answer"
import { ListQuestionAnswersUseCase } from "./list-question-answers"
import { UniqueEntityId } from "@/core/entities/unique-entity-id"
import { InMemoryAnswerAttachmentsRepository } from "@/test/repositories/in-memory-attachments-repository"

describe('List Recent Answers', () => {
  let inMemoryAnswerAttachmentsRepository: InMemoryAnswerAttachmentsRepository
  let inMemoryAnswerRepository: InMemoryAnswerRepository
  let sut: ListQuestionAnswersUseCase

  beforeEach(() => {
    inMemoryAnswerAttachmentsRepository = new InMemoryAnswerAttachmentsRepository()
    inMemoryAnswerRepository = new InMemoryAnswerRepository(inMemoryAnswerAttachmentsRepository)
    sut = new ListQuestionAnswersUseCase(inMemoryAnswerRepository)
  })

  it('should be able to list question answers', async () => {
    await inMemoryAnswerRepository.create(makeAnswer({questionId: new UniqueEntityId('question-1')}))
    await inMemoryAnswerRepository.create(makeAnswer({questionId: new UniqueEntityId('question-1')}))
    await inMemoryAnswerRepository.create(makeAnswer({questionId: new UniqueEntityId('question-1')}))
  
    const result = await sut.execute({
      questionId: 'question-1',
      page: 1
    })

    expect(result.value?.answers).toHaveLength(3)
  })

  it('should be able list paginated question answers', async () => {
      for(let i = 1; i <= 22; i++) {
         await inMemoryAnswerRepository.create(makeAnswer({questionId: new UniqueEntityId('question-1')}))
      }
      
      const result = await sut.execute({
        questionId: 'question-1',
        page: 2
      })
  
      expect(result.value?.answers).toHaveLength(2)
    })
})