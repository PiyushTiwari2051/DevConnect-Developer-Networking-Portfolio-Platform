export class ApiResponse<T = any> {
  constructor(
    public readonly success: boolean,
    public readonly data: T,
    public readonly message?: string
  ) {}

  static ok<T>(data: T, message?: string) {
    return new ApiResponse(true, data, message);
  }

  static created<T>(data: T, message?: string) {
    return new ApiResponse(true, data, message);
  }
}
