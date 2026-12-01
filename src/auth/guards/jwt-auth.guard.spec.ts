import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { JwtAuthGuard } from './jwt-auth.guard.js';


describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let reflector: { getAllAndOverride: ReturnType<typeof vi.fn> };
  let context: ExecutionContext;

  const createMockExecutionContext = (): ExecutionContext =>
    ({
      getHandler: vi.fn(() => 'handler'),
      getClass: vi.fn(() => 'class'),
      switchToHttp: vi.fn(),
      getArgs: vi.fn(),
      getArgByIndex: vi.fn(),
      switchToRpc: vi.fn(),
      switchToWs: vi.fn(),
      getType: vi.fn(),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    reflector = {
      getAllAndOverride: vi.fn(),
    };

    guard = new JwtAuthGuard(reflector as unknown as Reflector);
    context = createMockExecutionContext();
  });

  describe('canActivate', () => {
    it('should return true when route is marked as public', () => {
      reflector.getAllAndOverride.mockReturnValue(true);

      const result = guard.canActivate(context);

      expect(result).toBe(true);
      expect(reflector.getAllAndOverride).toHaveBeenCalledWith('isPublic', [
        context.getHandler(),
        context.getClass(),
      ]);
    });

    it.each([false, undefined])(
      'should call super.canActivate when isPublic metadata is %s',
      (metadataValue) => {
        reflector.getAllAndOverride.mockReturnValue(metadataValue);

        const superCanActivate = vi
          .spyOn(Object.getPrototypeOf(JwtAuthGuard.prototype), 'canActivate')
          .mockReturnValue(true);

        const result = guard.canActivate(context);

        expect(result).toBe(true);
        expect(superCanActivate).toHaveBeenCalledWith(context);

        superCanActivate.mockRestore();
      },
    );
  });
});