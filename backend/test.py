from barcode import Code128
from barcode.writer import ImageWriter
import io
import base64

def generar_codigo_barras_base64(codigo):
    codigo_limpio = ''.join(filter(str.isalnum, str(codigo))).upper()[:20]
    if not codigo_limpio:
        codigo_limpio = "00000000000000000000"
    writer = ImageWriter()
    writer.set_options({'module_width': 0.2, 'module_height': 15.0, 'quiet_zone': 2.0})
    buffer = io.BytesIO()
    Code128(codigo_limpio, writer=writer).write(buffer)
    buffer.seek(0)
    return f"data:image/png;base64,{base64.b64encode(buffer.getvalue()).decode()}"

# Prueba
print(generar_codigo_barras_base64("90201200891401010"))