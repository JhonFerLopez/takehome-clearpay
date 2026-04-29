export class SubmitReportCommand {
  constructor(
    public readonly reportId: string,
    public readonly actorId: string,
  ) {}
}
