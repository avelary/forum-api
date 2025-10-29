import type { AnswerRepository } from "../repositories/answers-repository" 
import { AnswerComment } from "../../enterprise/entities/answer-comment"
import type { AnswerCommentsRepository } from "../repositories/answers-comment-repository" 
import { UniqueEntityId } from "@/core/entities/unique-entity-id"
import { left, right, type Either } from "@/core/either"
import { ResourceNotFoundError } from "@/core/errors/errors/resource-not-found-error"

interface CommentOnAnswerUseCaseRequest {
  authorId: string
  answerId: string
  content: string
}

type CommentOnAnswerUseCaseResponse = Either<ResourceNotFoundError, { answerComment: AnswerComment }>

export class CommentOnAnswerUseCase {
  constructor(
    private answerRepository: AnswerRepository,
    private answerCommentRepository: AnswerCommentsRepository
  ) {}

  async execute({
    authorId,
    answerId,
    content
  }: CommentOnAnswerUseCaseRequest): Promise<CommentOnAnswerUseCaseResponse> {
    const answer = await this.answerRepository.findById(answerId)
    if(!answer){
      return left(new ResourceNotFoundError())
    }

    const answerComment = AnswerComment.create({
      authorId: new UniqueEntityId(authorId),
      answerId: new UniqueEntityId(answerId),
      content
    })

    await this.answerCommentRepository.create(answerComment)

    return right({ answerComment })
  }
}
