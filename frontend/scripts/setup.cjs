// C:\PPC\PagosOnline\frontend\scripts\setup.cjs
const fs = require('fs');
const path = require('path');

// Crear estructura de directorios necesaria
const dirs = [
  'src/components/ui/select',
  'src/components/ui/table',
  'src/components/ui/badge',
  'src/components/ui/button',
  'src/components/ui/card',
  'src/components/ui/input',
  'src/components/ui/label'
];

dirs.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`✅ Directorio creado: ${dir}`);
  }
});

// Copiar archivos base si no existen
const baseComponents = [
  {
    src: 'src/components/ui/button.jsx',
    content: `import * as React from "react";\nimport { Slot } from "@radix-ui/react-slot";\nimport { cva } from "class-variance-authority";\nimport { cn } from "@/lib/utils";\n\n// ... contenido completo de button.jsx ...\nexport { Button, buttonVariants }`
  },
  {
    src: 'src/components/ui/card.jsx',
    content: `import * as React from "react";\nimport { cn } from "@/lib/utils";\n\nconst Card = React.forwardRef(({ className, ...props }, ref) => (\n  <div\n    ref={ref}\n    className={cn("rounded-xl border bg-card text-card-foreground shadow", className)}\n    {...props} />\n));\n// ... resto del contenido ...\nexport { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }`
  }
];

baseComponents.forEach(file => {
  const filePath = path.join(process.cwd(), file.src);
  if (!fs.existsSync(filePath)) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, file.content);
    console.log(`✅ Archivo creado: ${file.src}`);
  }
});

console.log('\n🎉 ¡Configuración inicial completada!');
console.log('Ejecuta ahora: node scripts/clean-icons.cjs');