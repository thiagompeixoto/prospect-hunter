'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function ScrapingConfig() {
  const [config, setConfig] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    fetch('/config/scraping-config.json')
      .then((res) => res.json())
      .then((data) => setConfig(data as Record<string, unknown>))
      .catch(() => setConfig(null));
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuração de Scraping</CardTitle>
        <p className="text-xs text-muted-foreground">
          Para editar, modifique o arquivo config/scraping-config.json
          diretamente
        </p>
      </CardHeader>
      <CardContent>
        {config ? (
          <pre className="overflow-auto rounded-lg bg-muted/50 p-4 font-mono text-xs">
            {JSON.stringify(config, null, 2)}
          </pre>
        ) : (
          <p className="text-sm text-muted-foreground">
            Não foi possível carregar a configuração.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
