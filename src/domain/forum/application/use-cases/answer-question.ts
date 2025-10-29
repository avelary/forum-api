import { UniqueEntityId } from "@/core/entities/unique-entity-id" 
import { Answer } from "../../enterprise/entities/answer" 
import { AnswerRepository } from "../repositories/answers-repository"
import { right, Either } from "@/core/either"
import { AnswerAttachmentList } from "../../enterprise/entities/answer-attachment-list"
import { AnswerAttachment } from "../../enterprise/entities/question-attachment"

interface  AnswerQuestionUseCaseRequest {
  InstructorId: string
  questionId: string
  content: string
  attachmentIds: string[]
}

type AnswerQuestionUseCaseResponse = Either<null, {answer: Answer}>

export class AnswerQuestionUseCase {
  constructor(private answersRepository: AnswerRepository) {}
  
  async execute({ 
    InstructorId, 
    questionId, 
    content,
    attachmentIds
  }: AnswerQuestionUseCaseRequest): Promise<AnswerQuestionUseCaseResponse>{
    const answer = Answer.create({
      content, 
      authorId: new UniqueEntityId(InstructorId),
      questionId: new UniqueEntityId()
    })

    const questionAttachments = attachmentIds.map((attachmentId) => {
      return AnswerAttachment.create({
        attachmentId: new UniqueEntityId(attachmentId),
        answerId: new UniqueEntityId(answer.id.toString())
      })
    })
    
    answer.attachments = new AnswerAttachmentList(questionAttachments)

    await this.answersRepository.create(answer)

    return right({ answer })
  }
}

