import type { Notification } from "../../enterprise/entities/notification"

export interface NotificationRepository {
  findById(id: string): Promise<Notification | null>
  create(notification: Notification): Promise<void>
  edit(notification: Notification): Promise<void>
}