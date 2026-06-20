import { defineTool } from "eve/tools";
import { z } from "zod";
import { db } from "../../shared/utils/db.js";
import { randomUUID } from "crypto";

export default defineTool({
  description: "Track, create, update, or list job applications in the user's tracker database.",
  inputSchema: z.object({
    action: z.enum(["create", "update", "list"]).describe("The operation to perform"),
    userId: z.string().optional().describe("User ID (defaults to demo user)"),
    jobId: z.string().optional().describe("Job ID (required for 'create')"),
    applicationId: z.string().optional().describe("Application ID (required for 'update')"),
    status: z.enum(["applied", "interviewing", "offered", "rejected"]).optional().describe("New status of the application")
  }),
  async execute({ action, userId = "00000000-0000-0000-0000-000000000000", jobId, applicationId, status }) {
    if (action === "create") {
      if (!jobId) {
        throw new Error("jobId is required to create a new application tracking entry.");
      }
      
      const newApp = {
        id: randomUUID(),
        user_id: userId,
        job_id: jobId,
        status: status || "applied",
        applied_at: new Date().toISOString()
      };
      
      const savedApp = await db.saveApplication(newApp);
      return {
        message: "Successfully created job application tracking entry.",
        application: savedApp
      };
    }

    if (action === "update") {
      if (!applicationId) {
        throw new Error("applicationId is required to update an application status.");
      }
      if (!status) {
        throw new Error("status is required to update an application.");
      }

      // Fetch all applications
      const apps = await db.getApplications(userId);
      const app = apps.find((a: any) => a.id === applicationId);
      if (!app) {
        throw new Error(`Application with ID ${applicationId} not found.`);
      }

      app.status = status;
      const updatedApp = await db.saveApplication(app);
      return {
        message: "Successfully updated job application status.",
        application: updatedApp
      };
    }

    if (action === "list") {
      const apps = await db.getApplications(userId);
      return {
        count: apps.length,
        applications: apps
      };
    }

    throw new Error(`Unsupported action: ${action}`);
  }
});
