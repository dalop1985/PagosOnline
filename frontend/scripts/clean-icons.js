// C:\PPC\PagosOnline\frontend\scripts\clean-icons.js
import fs from 'node:fs';
import path from 'node:path';

// Directorios a limpiar
const directories = [
  'src/pages/contribuyente',
  'src/pages/admin',
  'src/pages/auth',
  'src/pages/public',
  'src/components',
  'src/layouts'
];

// Funciones de iconos que eliminar
const iconFunctions = [
  'function ArrowLeft()',
  'function User()',
  'function History()',
  'function Bell()',
  'function XCircle()',
  'function ArrowUpRight()',
  'function ArrowDownLeft()',
  'function Mail()',
  'function Clock()',
  'function Phone()',
  'function Barcode()',
  'function Bank()',
  'function Hash()',
  'function X()',
  'function Menu()',
  'function BarChart3()',
  'function FileText()',
  'function Users()',
  'function AlertTriangle()',
  'function Info()',
  'function DollarSign()',
  'function Receipt()',
  'function Home()',
  'function Settings()',
  'function LogOut()',
  'function Search()',
  'function Tag()',
  'function CheckCircle()',
  'function Loader()',
  'function RefreshIcon()',
  'function XCircle()',
  'function Facebook()',
  'function Twitter()',
  'function Instagram()',
  'function Youtube()',
  'function MapPin()',
  'function UserPlus()'
];

function cleanFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;
    let changes = 0;

    // Eliminar funciones de iconos
    iconFunctions.forEach(func => {
      const regex = new RegExp(`${func}[^}]*}\\n`, 'g');
      const newContent = content.replace(regex, '');
      if (newContent !== content) {
        changes++;
        content = newContent;
      }
    });

    // Eliminar importaciones duplicadas de auth
    const authImportRegex = /import\s+{\s*auth\s*}\s+from\s+'@\/utils\/auth';/g;
    let authImportCount = (content.match(authImportRegex) || []).length;
    if (authImportCount > 1) {
      content = content.replace(authImportRegex, match => {
        if (--authImportCount === 0) return match;
        return '';
      });
      changes++;
    }

    if (changes > 0) {
      fs.writeFileSync(filePath, content);
      console.log(`✅ Archivo limpiado: ${path.relative(process.cwd(), filePath)}`);
      return true;
    }

    return false;
  } catch (error) {
    console.error(`❌ Error limpiando ${filePath}:`, error);
    return false;
  }
}

function cleanDirectory(dirPath) {
  let cleanedCount = 0;
  let totalCount = 0;

  try {
    const files = fs.readdirSync(dirPath);

    files.forEach(file => {
      const filePath = path.join(dirPath, file);
      const stat = fs.statSync(filePath);

      if (stat.isDirectory()) {
        const result = cleanDirectory(filePath);
        cleanedCount += result.cleanedCount;
        totalCount += result.totalCount;
      } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
        totalCount++;
        if (cleanFile(filePath)) {
          cleanedCount++;
        }
      }
    });

  } catch (error) {
    console.error(`❌ Error leyendo directorio ${dirPath}:`, error);
  }

  return { cleanedCount, totalCount };
}

console.log('🔍 Limpiando archivos de funciones de iconos duplicadas...');
console.log('===============================================');

directories.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  if (fs.existsSync(fullPath)) {
    console.log(`\n📁 Directorio: ${dir}`);
    const result = cleanDirectory(fullPath);
    console.log(`✅ ${result.cleanedCount}/${result.totalCount} archivos limpiados`);
  } else {
    console.log(`\n📁 Directorio no encontrado: ${dir}`);
  }
});

console.log('\n🎉 ¡Limpieza completada!');
console.log('Ahora debes reiniciar el servidor de desarrollo.');