import { InMemoryQuestionRepository } from '@/test/repositories/in-memory-questions-repository'
import { makeQuestion } from '@/test/factories/make-question'
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { EditQuestionUseCase } from './edit-question'
import { NotAllowedError } from '@/core/errors/errors/not-allowed-error'
import { InMemoryQuestionAttachmentsRepository } from '@/test/repositories/in-memory-question-attachments-repository'
import { makeQuestionAttachment } from '@/test/factories/make-question-attachments'

let inMemoryQuestionAttachmentRepository: InMemoryQuestionAttachmentsRepository
let inMemoryQuestionRepository: InMemoryQuestionRepository
let sut: EditQuestionUseCase

describe('Edit Question', () => {
  beforeEach(() => {
    inMemoryQuestionAttachmentRepository = new InMemoryQuestionAttachmentsRepository()
    inMemoryQuestionRepository = new InMemoryQuestionRepository(inMemoryQuestionAttachmentRepository)
    inMemoryQuestionAttachmentRepository = new InMemoryQuestionAttachmentsRepository()
    sut = new EditQuestionUseCase(
      inMemoryQuestionRepository, 
      inMemoryQuestionAttachmentRepository
    )
  })

  it('should be able to edit a question', async () => {
    const newQuestion = makeQuestion({
      authorId: new UniqueEntityId('author-1')
    }, new UniqueEntityId('question-1'))
    
    await inMemoryQuestionRepository.create(newQuestion)

    inMemoryQuestionAttachmentRepository.items.push(
      makeQuestionAttachment({
        questionId: newQuestion.id,
        attachmentId: new UniqueEntityId('1')
      }),
      makeQuestionAttachment({
        questionId: newQuestion.id,
        attachmentId: new UniqueEntityId('2')
      })
    )

    const question = await sut.execute({
      authorId: 'author-1',
      questionId: newQuestion.id.toString(),
      title: 'second title',
      content: 'second content',
      attachmentIds: ['1', '3']
      })

    expect(inMemoryQuestionRepository.items[0]).toMatchObject({
      title: 'second title',
      content: 'second content'
    })

    expect(inMemoryQuestionRepository.items[0]?.attachments.currentItems).toHaveLength(2)
    expect(inMemoryQuestionRepository.items[0]?.attachments.currentItems).toEqual([
      expect.objectContaining({ attachmentId: new UniqueEntityId('1')}),
      expect.objectContaining({ attachmentId: new UniqueEntityId('3')})
    ])
  })

  it('should not be able to edit a question from another user', async () => {
      const newQuestion = makeQuestion({
        authorId: new UniqueEntityId('author-1')
      }, new UniqueEntityId('question-1'))
      
      await inMemoryQuestionRepository.create(newQuestion)
  
      const result = await sut.execute({
          authorId: 'author-2',
          questionId: 'question-1',
          title: 'second title',
          content: 'second content',
          attachmentIds: []
        })

      expect(result.isLeft()).toBe(true)
      expect(result.value).toBeInstanceOf(NotAllowedError)
    })
})

