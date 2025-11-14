import { useImportHistory } from '../hooks/useImportHistory';

/**
 * Componente de debug para verificar o que está sendo retornado pela API
 * Use este componente temporariamente para debugar problemas
 */
export function ImportHistoryDebug() {
  const { data, isLoading, error } = useImportHistory({ limit: 5 });

  return (
    <div className="bg-gray-100 p-4 rounded-lg font-mono text-xs overflow-auto max-h-96">
      <h3 className="font-bold text-lg mb-2">Debug Info:</h3>

      <div className="mb-4">
        <strong>Loading:</strong> {isLoading ? 'true' : 'false'}
      </div>

      {error && (
        <div className="mb-4">
          <strong className="text-red-600">Error:</strong>
          <pre className="text-red-600 whitespace-pre-wrap">{JSON.stringify(error, null, 2)}</pre>
        </div>
      )}

      {data && (
        <div>
          <strong>Data received:</strong>
          <pre className="whitespace-pre-wrap bg-white p-2 rounded mt-2">
            {JSON.stringify(data, null, 2)}
          </pre>

          <div className="mt-4">
            <strong>Data structure check:</strong>
            <ul className="list-disc ml-4 mt-2">
              <li>data exists: {data ? '✓' : '✗'}</li>
              <li>data.data exists: {data?.data ? '✓' : '✗'}</li>
              <li>data.data is array: {Array.isArray(data?.data) ? '✓' : '✗'}</li>
              <li>data.data length: {data?.data?.length ?? 'undefined'}</li>
              <li>data.total: {data?.total ?? 'undefined'}</li>
            </ul>
          </div>

          {data?.data && data.data.length > 0 && (
            <div className="mt-4">
              <strong>First import sample:</strong>
              <pre className="whitespace-pre-wrap bg-white p-2 rounded mt-2">
                {JSON.stringify(data.data[0], null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
