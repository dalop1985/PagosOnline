import re
from datetime import timedelta
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .models import User, ContribuyentePerfil
from .services import generar_codigo, enviar_codigo_verificacion, verificar_codigo, enviar_codigo_recuperacion
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import ensure_csrf_cookie
import logging
logger = logging.getLogger(__name__)
from django.db import transaction


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    try:
        email = request.data.get('email')
        password = request.data.get('password')

        if not email or not password:
            logger.warning(f"Login incompleto: email={bool(email)} password={bool(password)}")
            return Response(
                {'error': 'Correo electrónico y contraseña son requeridos'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = authenticate(request, username=email, password=password)
        except Exception as e:
            logger.error(f"Error autenticando usuario {email}: {str(e)}", exc_info=True)
            return Response({'error': 'Error al validar credenciales'}, status=status.HTTP_401_UNAUTHORIZED)
        if user and user.is_active:
            try:
                login(request, user)
            except Exception as e:
                print(f"Login failure for {email}: {str(e)}")
                logger.error(f"Error iniciando sesión para {email}: {str(e)}", exc_info=True)
                return Response({'error': 'Error al iniciar sesión'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

            perfil_info = {}
            try:
                perfil = user.contribuyente_perfil
                perfil_info = {
                    'full_name': perfil.full_name,
                    'direccion': perfil.direccion,
                    'telefono': perfil.telefono,
                    'tipo': perfil.tipo,
                    'rfc': perfil.rfc,
                    'curp': perfil.curp,
                    'numero_pasaporte': perfil.numero_pasaporte,
                    'estatus_validacion': perfil.estatus_validacion,
                }
            except ContribuyentePerfil.DoesNotExist:
                perfil_info = {
                    'full_name': email.split('@')[0].title(),
                    'direccion': '',
                    'telefono': '',
                    'tipo': 'nacional',
                    'rfc': '',
                    'curp': '',
                    'numero_pasaporte': '',
                    'estatus_validacion': 'pendiente',
                }
            except Exception as e:
                logger.error(f"Error al leer perfil de usuario {email}: {str(e)}")
                perfil_info = {
                    'full_name': email.split('@')[0].title(),
                    'direccion': '',
                    'telefono': '',
                    'tipo': 'nacional',
                    'rfc': '',
                    'curp': '',
                    'numero_pasaporte': '',
                    'estatus_validacion': 'pendiente',
                }

            logger.info(f"Login exitoso: {email}")
            return Response({
                'user': {
                    'email': user.email,
                    'role': user.role,
                    'is_email_verified': user.is_email_verified,
                    **perfil_info
                },
                'token': 'session-auth'
            })

        logger.warning(f"Credenciales inválidas: {email}")
        return Response({'error': 'Credenciales inválidas'}, status=status.HTTP_401_UNAUTHORIZED)
    except Exception as e:
        print(f"Login internal error: {str(e)}")
        logger.error(f"Error interno en login_view: {str(e)}", exc_info=True)
        return Response({'error': 'Error interno del servidor'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    """Endpoint para obtener información del usuario autenticado"""
    try:
        perfil_info = {}
        try:
            perfil = request.user.contribuyente_perfil
            perfil_info = {
                'full_name': perfil.full_name,
                'direccion': perfil.direccion,
                'telefono': perfil.telefono,
                'tipo': perfil.tipo,
                'rfc': perfil.rfc,
                'curp': perfil.curp,
                'numero_pasaporte': perfil.numero_pasaporte,
                'estatus_validacion': perfil.estatus_validacion,
            }
        except ContribuyentePerfil.DoesNotExist:
            perfil_info = {
                'full_name': request.user.email.split('@')[0].title(),
                'direccion': '',
                'telefono': '',
                'tipo': 'nacional',
                'rfc': '',
                'curp': '',
                'numero_pasaporte': '',
                'estatus_validacion': 'pendiente',
            }

        return Response({
            'email': request.user.email,
            'role': request.user.role,
            'is_email_verified': request.user.is_email_verified,
            **perfil_info
        })
    except Exception as e:
        return Response({'error': 'Error al obtener información del usuario'},
                        status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def session_info(request):
    """Endpoint para verificar si la sesión es válida"""
    return Response({
        'valid': True,
        'user': {
            'email': request.user.email,
            'role': request.user.role,
            'is_authenticated': True
        }
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """Cierra la sesión actual del usuario."""
    logout(request)
    return Response({'message': 'Sesión cerrada correctamente'}, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def get_csrf_token(request):
    """Endpoint para obtener el token CSRF (útil para frontend)."""
    from django.middleware.csrf import get_token
    token = get_token(request)
    return Response({'detail': 'CSRF cookie set', 'csrf_token': token}, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_step1(request):
    print("Datos recibidos:", request.data)
    email = request.data.get('email')
    password = request.data.get('password')
    print("Email:", email, "| Password (longitud):", len(password) if password else 0)

    if not email or not password:
        return Response(
            {'error': 'Correo electrónico y contraseña son requeridos'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(email=email).exists():
        return Response({'error': 'El correo ya está registrado'}, status=status.HTTP_400_BAD_REQUEST)

    if len(password) < 8 or not re.search(r'[A-Z]', password) or not re.search(r'\d', password):
        return Response(
            {'error': 'La contraseña debe tener al menos 8 caracteres, una mayúscula y un número'},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = User(email=email, is_active=False)
    user.set_password(password)
    codigo = generar_codigo()
    user.verification_code = codigo
    user.verification_expires = timezone.now() + timedelta(minutes=10)
    user.save()

    enviar_codigo_verificacion(email, codigo)
    return Response({'message': 'Código enviado'}, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_email(request):
    email = request.data.get('email')
    codigo = request.data.get('codigo')

    if not email or not codigo:
        return Response(
            {'error': 'Correo electrónico y código son requeridos'},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = verificar_codigo(email, codigo)
    if user:
        return Response({'temp_token': str(user.id)}, status=status.HTTP_200_OK)
    return Response({'error': 'Código inválido o expirado'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def complete_registration(request):
    temp_token = request.data.get('temp_token')
    try:
        user = User.objects.get(id=temp_token)
    except User.DoesNotExist:
        return Response({'error': 'Token inválido'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        with transaction.atomic():
            try:
                perfil = user.contribuyente_perfil
                perfil.full_name = request.data['full_name']
                perfil.direccion = request.data['direccion']
                perfil.telefono = request.data.get('telefono', '')
                perfil.tipo = request.data['tipo']
                perfil.rfc = request.data.get('rfc')
                perfil.curp = request.data.get('curp')
                perfil.numero_pasaporte = request.data.get('numero_pasaporte')
                perfil.save()
            except ContribuyentePerfil.DoesNotExist:
                perfil = ContribuyentePerfil.objects.create(
                    user=user,
                    full_name=request.data['full_name'],
                    direccion=request.data['direccion'],
                    telefono=request.data.get('telefono', ''),
                    tipo=request.data['tipo'],
                    rfc=request.data.get('rfc'),
                    curp=request.data.get('curp'),
                    numero_pasaporte=request.data.get('numero_pasaporte')
                )

            user.is_active = True
            user.save()

            from django.core.mail import send_mail
            try:
                send_mail(
                    '¡Bienvenido al Portal Ciudadano!',
                    f'Hola {perfil.full_name}, tu cuenta ha sido creada. Pronto será validada por el municipio.',
                    'noreply@tu-municipio.gov.mx',
                    [user.email],
                    fail_silently=False,
                )
            except Exception:
                pass

            return Response({'message': 'Registro completado'}, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({'error': f'Error al completar registro: {str(e)}'},
                        status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([AllowAny])
def request_password_reset(request):
    email = request.data.get('email')
    if not email:
        return Response(
            {'error': 'Correo electrónico es requerido'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        user = User.objects.get(email=email)
        codigo = generar_codigo()
        user.verification_code = codigo
        user.verification_expires = timezone.now() + timedelta(minutes=10)
        user.save()
        enviar_codigo_recuperacion(email, codigo)
        return Response({'message': 'Código enviado'}, status=status.HTTP_200_OK)
    except User.DoesNotExist:
        return Response({'error': 'Correo no registrado'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_password_reset(request):
    email = request.data.get('email')
    codigo = request.data.get('codigo')
    nueva_password = request.data.get('nueva_password')

    if not email or not codigo or not nueva_password:
        return Response(
            {'error': 'Email, código y nueva contraseña son requeridos'},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = verificar_codigo(email, codigo)
    if not user:
        return Response({'error': 'Código inválido o expirado'}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(nueva_password)
    user.verification_code = None
    user.save()
    return Response({'message': 'Contraseña actualizada'}, status=status.HTTP_200_OK)