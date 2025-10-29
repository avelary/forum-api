import { left, right, type Either } from "@/core/either"
import type { Answer } from "../../enterprise/entities/answer"
import type { AnswerRepository } from "../repositories/answers-repository"
import { ResourceNotFoundError } from "@/core/errors/errors/resource-not-found-error"
import { NotAllowedError } from "@/core/errors/errors/not-allowed-error"
import { AnswerAttachmentList } from "../../enterprise/entities/answer-attachment-list"
import { AnswerAttachment } from "../../enterprise/entities/question-attachment"
import { UniqueEntityId } from "@/core/entities/unique-entity-id"
import type { AnswerAttachmentsRepository } from "../repositories/answer-attachment-repository"

interface EditAnswerUseCaseRequest {
  authorId: string
  answerId: string
  content: string
  attachmentIds: string[]
}

type EditAnswerUseCaseResponse = Either<ResourceNotFoundError | NotAllowedError, { answer: Answer }>

export class EditAnswerUseCase {
  constructor(
    private answerRepository: AnswerRepository,
    private answerAttachmentsRepository: AnswerAttachmentsRepository
  ) {}

  async execute({
    authorId,
    answerId,
    content,
    attachmentIds
  }: EditAnswerUseCaseRequest): Promise<EditAnswerUseCaseResponse> {
    const answer = await this.answerRepository.findById(answerId)

    if(!answer){
      return left(new ResourceNotFoundError())
    }

    if(authorId !== answer.authorId.toString()) {
      return left(new NotAllowedError())
    }

    const currentAnswerAttachments = await this.answerAttachmentsRepository.findManyByAnswerId(answerId)
    const answerAttachmentList = new AnswerAttachmentList(currentAnswerAttachments)
    
    const answerAttachments = attachmentIds.map((attachmentId) => {
      return AnswerAttachment.create({
        attachmentId: new UniqueEntityId(attachmentId),
        answerId: new UniqueEntityId(answer.id.toString())
      })
    })
    
    answerAttachmentList.update(answerAttachments)
    answer.content = content
    answer.attachments = answerAttachmentList

    await this.answerRepository.edit(answer)

    return right({ answer })
  }
}
