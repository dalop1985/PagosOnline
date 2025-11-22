// C:\PPC\PagosOnline\frontend\scripts\clean-icons.cjs
const fs = require('fs');
const path = require('path');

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
  'function DollarIcon()',
  'function Receipt()',
  'function Home()',
  'function Settings()',
  'function LogOut()',
  'function Search()',
  'function Tag()',
  'function CheckCircle()',
  'function Loader()',
  'function RefreshIcon()',
  'function Facebook()',
  'function Twitter()',
  'function Instagram()',
  'function Youtube()',
  'function MapPin()',
  'function UserPlus()',
  'function Card()',
  'function CardHeader()',
  'function CardContent()',
  'function CardFooter()',
  'function Badge()',
  'function Button()',
  'function Input()',
  'function Label()'
];

function cleanFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;
    let changes = 0;
    
    // Eliminar funciones de iconos y componentes duplicados
    iconFunctions.forEach(func => {
      // Buscar y eliminar funciones definidas en el archivo
      const regex = new RegExp(`function\\s+${func.split('(')[0].trim().replace('function ', '')}\\s*\\([^)]*\\)\\s*{[^}]*}\\n?`, 'g');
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
    
    // Eliminar importaciones de componentes UI que ya existen en lib
    const uiComponentRegex = /import\s+{\s*(Card|CardHeader|CardContent|CardFooter|Badge|Button|Input|Label|Select|SelectContent|SelectItem|SelectTrigger|SelectValue)\s*}\s+from\s+'@\/components\/ui\/\1';/g;
    content = content.replace(uiComponentRegex, '');
    changes++;
    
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
    if (!fs.existsSync(dirPath)) {
      console.log(`⚠️ Directorio no encontrado: ${dirPath}`);
      return { cleanedCount, totalCount };
    }
    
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

console.log('🔍 Limpiando archivos de funciones duplicadas...');
console.log('===============================================');

directories.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  if (fs.existsSync(fullPath)) {
    console.log(`\n📁 Directorio: ${dir}`);
    const result = cleanDirectory(fullPath);
    console.log(`✅ ${result.cleanedCount}/${result.totalCount} archivos limpiados`);
  } else {
    console.log(`\n⚠️ Directorio no encontrado: ${dir}`);
  }
});

console.log('\n🎉 ¡Limpieza completada!');
console.log('Ahora debes reiniciar el servidor de desarrollo.');