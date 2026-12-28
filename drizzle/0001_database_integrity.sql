-- Legacy Grants without a login: ignored since #48, and in the way of NOT NULL below.
DELETE FROM "folder_permission" WHERE "tailscale_login" IS NULL;--> statement-breakpoint
ALTER TABLE "folder_permission" ALTER COLUMN "tailscale_login" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "folder" DROP COLUMN "label";--> statement-breakpoint
ALTER TABLE "folder_permission" ADD CONSTRAINT "folder_permission_access_check" CHECK ("folder_permission"."access" IN ('view', 'edit'));