import { Button, Dialog, Input } from '@my-billings/ui';
import { useState } from 'react';

type PdfPasswordDialogProps = {
  isOpen: boolean;
  onSubmit: (password: string) => void;
  onCancel: () => void;
  fileName: string;
  attempt: number;
  errorMessage?: string;
};

export const PdfPasswordDialog = ({
  isOpen,
  onSubmit,
  onCancel,
  fileName,
  attempt,
  errorMessage,
}: PdfPasswordDialogProps) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim()) {
      onSubmit(password);
      setPassword('');
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(details) => !details.open && onCancel()}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.CloseTrigger />

          <Dialog.Title>PDF Protegido por Senha</Dialog.Title>

          <Dialog.Description>
            O arquivo <span className="font-medium">{fileName}</span> está protegido.
          </Dialog.Description>

          {attempt > 1 && (
            <div className="mt-4 rounded-md bg-yellow-50 p-3 border border-yellow-200">
              <div className="flex">
                <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <p className="ml-3 text-sm text-yellow-800">
                  Tentativa {attempt}. {errorMessage || 'Senha incorreta. Tente novamente.'}
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <Input.Label htmlFor="pdf-password">Digite a senha do PDF</Input.Label>

              <div className="mt-2">
                <Input.Root>
                  <Input.Field
                    id="pdf-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Senha"
                    autoFocus
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-gray-600"
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showPassword ? (
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </Input.Root>
              </div>

              <p className="mt-2 text-xs text-gray-500">
                A senha será usada apenas para extrair os dados e não será armazenada.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" onClick={onCancel} variant="secondary" fullWidth>
                Cancelar
              </Button>
              <Button type="submit" variant="primary" fullWidth disabled={!password.trim()}>
                Desbloquear
              </Button>
            </div>
          </form>

          <div className="pt-4 mt-4 border-t border-gray-200">
            <details className="text-xs text-gray-600">
              <summary className="cursor-pointer font-medium hover:text-gray-900">
                Não consigo desbloquear o PDF
              </summary>
              <div className="mt-2 space-y-2 pl-2">
                <p>• Verifique se a senha está correta (maiúsculas/minúsculas importam)</p>
                <p>• Tente remover a senha usando ferramentas como qpdf ou Preview</p>
                <p>• Entre em contato com quem enviou o PDF para obter a senha</p>
              </div>
            </details>
          </div>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
};
