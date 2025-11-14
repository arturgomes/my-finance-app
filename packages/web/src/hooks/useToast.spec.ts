import { describe, expect, it, vi } from 'vitest';
import { toaster, useToast } from './useToast';

describe('useToast', () => {
  it('should return toast methods', () => {
    const toast = useToast();

    expect(toast).toHaveProperty('success');
    expect(toast).toHaveProperty('error');
    expect(toast).toHaveProperty('warning');
    expect(toast).toHaveProperty('info');
    expect(toast).toHaveProperty('default');
  });

  it('should create success toast', () => {
    const toast = useToast();
    const createSpy = vi.spyOn(toaster, 'create');

    const TITLE = 'Success';
    const DESCRIPTION = 'Operation completed';

    toast.success({ title: TITLE, description: DESCRIPTION });

    expect(createSpy).toHaveBeenCalledWith({
      title: TITLE,
      description: DESCRIPTION,
      type: 'success',
    });
  });

  it('should create error toast', () => {
    const toast = useToast();
    const createSpy = vi.spyOn(toaster, 'create');

    const TITLE = 'Error';
    const DESCRIPTION = 'Something went wrong';

    toast.error({ title: TITLE, description: DESCRIPTION });

    expect(createSpy).toHaveBeenCalledWith({
      title: TITLE,
      description: DESCRIPTION,
      type: 'error',
    });
  });

  it('should create warning toast', () => {
    const toast = useToast();
    const createSpy = vi.spyOn(toaster, 'create');

    const TITLE = 'Warning';
    const DESCRIPTION = 'Please be careful';

    toast.warning({ title: TITLE, description: DESCRIPTION });

    expect(createSpy).toHaveBeenCalledWith({
      title: TITLE,
      description: DESCRIPTION,
      type: 'warning',
    });
  });

  it('should create info toast', () => {
    const toast = useToast();
    const createSpy = vi.spyOn(toaster, 'create');

    const TITLE = 'Info';
    const DESCRIPTION = 'Here is some information';

    toast.info({ title: TITLE, description: DESCRIPTION });

    expect(createSpy).toHaveBeenCalledWith({
      title: TITLE,
      description: DESCRIPTION,
      type: 'info',
    });
  });

  it('should create default toast', () => {
    const toast = useToast();
    const createSpy = vi.spyOn(toaster, 'create');

    const TITLE = 'Default';

    toast.default({ title: TITLE });

    expect(createSpy).toHaveBeenCalledWith({
      title: TITLE,
      type: 'default',
    });
  });

  it('should create toast without description', () => {
    const toast = useToast();
    const createSpy = vi.spyOn(toaster, 'create');

    const TITLE = 'Only title';

    toast.success({ title: TITLE });

    expect(createSpy).toHaveBeenCalledWith({
      title: TITLE,
      type: 'success',
    });
  });

  it('should create toast with custom duration', () => {
    const toast = useToast();
    const createSpy = vi.spyOn(toaster, 'create');

    const TITLE = 'Custom duration';
    const DURATION = 10000;

    toast.success({ title: TITLE, duration: DURATION });

    expect(createSpy).toHaveBeenCalledWith({
      title: TITLE,
      duration: DURATION,
      type: 'success',
    });
  });
});
