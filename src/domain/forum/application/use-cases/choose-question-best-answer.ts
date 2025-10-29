import { left, right, Either } from "@/core/either"
import { Question } from "../../enterprise/entities/question"
import type { AnswerRepository } from "../repositories/answers-repository"
import type { QuestionRepository } from "../repositories/question-repository"
import { ResourceNotFoundError } from "@/core/errors/errors/resource-not-found-error"
import { NotAllowedError } from "@/core/errors/errors/not-allowed-error"

interface ChooseQuestionBestAnswerUseCaseRequest {
  authorId: string
  answerId: string
}

type ChooseQuestionBestAnswerUseCaseResponse = Either<ResourceNotFoundError | NotAllowedError, {question: Question}>

export class ChooseQuestionBestAnswerUseCase {
  constructor(
    private answerRepository: AnswerRepository, 
    private questionRepository: QuestionRepository
  ) {}

  async execute({
    authorId,
    answerId
  }: ChooseQuestionBestAnswerUseCaseRequest): Promise<ChooseQuestionBestAnswerUseCaseResponse> {
    const answer = await this.answerRepository.findById(answerId)

    if(!answer){
      return left(new ResourceNotFoundError())
    }

    const question = await this.questionRepository.findById(answer.questionId.toString())

    if(!question){
      return left(new ResourceNotFoundError())
    }

    if(authorId !== question.authorId.toString()) {
      return left(new NotAllowedError())
    }

    question.bestAnswerId = answer.id

    await this.questionRepository.edit(question)

    return right({question})
  }
}
