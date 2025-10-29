import { InMemoryAnswerRepository } from '@/test/repositories/in-memory-answers-repository'
import { makeAnswer } from '@/test/factories/make-answer'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { EditAnswerUseCase } from './edit-answer'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { InMemoryAnswerAttachmentsRepository } from '@/test/repositories/in-memory-attachments-repository'
import { makeAnswerAttachment } from '@/test/factories/make-answer-attachment'

let inMemoryAnswerAttachmentsRepository: InMemoryAnswerAttachmentsRepository
let inMemoryAnswerRepository: InMemoryAnswerRepository
let sut: EditAnswerUseCase

describe('Edit Answer', () => {
  beforeEach(() => {
    inMemoryAnswerAttachmentsRepository = new InMemoryAnswerAttachmentsRepository()
    inMemoryAnswerRepository = new InMemoryAnswerRepository(inMemoryAnswerAttachmentsRepository)
    sut = new EditAnswerUseCase(inMemoryAnswerRepository, inMemoryAnswerAttachmentsRepository)
  })

  it('should be able to edit a answer', async () => {
    const newAnswer = makeAnswer({
      authorId: new UniqueEntityId('author-1')
    }, new UniqueEntityId('answer-1'))
    
    await inMemoryAnswerRepository.create(newAnswer)

    inMemoryAnswerAttachmentsRepository.items.push(
      makeAnswerAttachment({
        answerId: newAnswer.id,
        attachmentId: new UniqueEntityId('1')
      }),
      makeAnswerAttachment({
        answerId: newAnswer.id,
        attachmentId: new UniqueEntityId('2')
      })
    )

    const answer = await sut.execute({
      authorId: 'author-1',
      answerId: newAnswer.id.toString(),
      content: 'second content',
      attachmentIds: ['1', '3']
    })

    expect(inMemoryAnswerRepository.items[0]).toMatchObject({
      content: 'second content'
    })

    expect(inMemoryAnswerRepository.items[0]?.attachments.currentItems).toHaveLength(2)
    expect(inMemoryAnswerRepository.items[0]?.attachments.currentItems).toEqual([
      expect.objectContaining({ attachmentId: new UniqueEntityId('1')}),
      expect.objectContaining({ attachmentId: new UniqueEntityId('3')})
    ])
  })

  it('should not be able to edit a answer from another user', async () => {
      const newAnswer = makeAnswer({
        authorId: new UniqueEntityId('author-1')
      }, new UniqueEntityId('answer-1'))
      
      await inMemoryAnswerRepository.create(newAnswer)
  
      const result = await sut.execute({
        authorId: 'author-2',
        answerId: 'answer-1',
        content: 'second content',
        attachmentIds: []
      })

      expect(result.isLeft()).toBe(true)
      expect(result.value).toBeInstanceOf(NotAllowedError)
    })
})

