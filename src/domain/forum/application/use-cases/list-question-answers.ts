import { right, type Either } from "@/core/either"
import type { Answer } from "../../enterprise/entities/answer"
import type { AnswerRepository } from "../repositories/answers-repository"

interface LIstQuestionAnswersUseCaseRequest {
  questionId: string
  page: number
}

type LIstQuestionAnswersUseCaseResponse = Either<null, { answers: Answer[] }>

export class ListQuestionAnswersUseCase {
  constructor(private answersRepository: AnswerRepository) {}

  async execute({
    questionId,
    page
  }: LIstQuestionAnswersUseCaseRequest): Promise<LIstQuestionAnswersUseCaseResponse> {
    const answers = await this.answersRepository.findManyByQuestionId(questionId, { page })

    return right({ answers })
  }
}
