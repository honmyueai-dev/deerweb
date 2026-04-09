from rest_framework import viewsets, status, filters, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.authtoken.models import Token
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from django.db import connection
from datetime import datetime
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from .models import Deer, Product, Customer, Sale, SaleItem, Bloodline, HarvestRecord
from .serializers import (DeerSerializer, ProductSerializer, CustomerSerializer,
                         SaleSerializer, BloodlineSerializer, SaleItemSerializer,
                         HarvestRecordSerializer)
from .calendar_utils import get_calendar_info


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def health_view(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
            cursor.fetchone()
        db_ok = True
    except Exception:
        db_ok = False

    status_code = status.HTTP_200_OK if db_ok else status.HTTP_503_SERVICE_UNAVAILABLE
    return Response({'status': 'ok' if db_ok else 'degraded', 'database': db_ok}, status=status_code)


@api_view(['GET'])
def calendar_info(request):
    date_str = request.query_params.get('date')
    if not date_str:
        return Response({'detail': 'Missing required query param: date (YYYY-MM-DD)'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        value = datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        return Response({'detail': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

    return Response(get_calendar_info(value), status=status.HTTP_200_OK)


def _user_payload(user):
    return {
        'id': user.id,
        'username': user.username,
        'full_name': user.get_full_name(),
        'email': user.email,
        'is_staff': user.is_staff,
        'is_active': user.is_active,
        'last_login': user.last_login,
    }


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    username = (request.data.get('username') or '').strip()
    password = request.data.get('password') or ''

    if not username or not password:
        return Response({'detail': 'username and password are required'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(username=username, password=password)
    if not user:
        return Response({'detail': '帳號或密碼錯誤'}, status=status.HTTP_401_UNAUTHORIZED)

    if not user.is_active:
        return Response({'detail': '帳號已停用'}, status=status.HTTP_403_FORBIDDEN)

    token, _ = Token.objects.get_or_create(user=user)
    return Response({'token': token.key, 'user': _user_payload(user)}, status=status.HTTP_200_OK)


@api_view(['POST'])
def logout_view(request):
    if request.auth:
        request.auth.delete()
    return Response({'detail': '已登出'}, status=status.HTTP_200_OK)


@api_view(['GET'])
def me_view(request):
    return Response(_user_payload(request.user), status=status.HTTP_200_OK)


@api_view(['GET', 'POST'])
def account_list_create_view(request):
    if request.method == 'GET':
        users = User.objects.all().order_by('username')
        return Response([_user_payload(user) for user in users], status=status.HTTP_200_OK)

    username = (request.data.get('username') or '').strip()
    password = request.data.get('password') or ''
    full_name = (request.data.get('full_name') or '').strip()
    email = (request.data.get('email') or '').strip()
    is_staff = bool(request.data.get('is_staff', False))
    is_active = bool(request.data.get('is_active', True))

    if not username or not password:
        return Response({'detail': 'username and password are required'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(username=username).exists():
        return Response({'detail': '帳號已存在'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(
        username=username,
        password=password,
        email=email,
        is_staff=is_staff,
        is_active=is_active,
    )

    if full_name:
        parts = full_name.split(' ', 1)
        user.first_name = parts[0]
        user.last_name = parts[1] if len(parts) > 1 else ''
        user.save(update_fields=['first_name', 'last_name'])

    return Response(_user_payload(user), status=status.HTTP_201_CREATED)


@api_view(['PATCH', 'DELETE'])
def account_detail_view(request, pk):
    user = User.objects.filter(pk=pk).first()
    if not user:
        return Response({'detail': '帳號不存在'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        if request.user.id == user.id:
            return Response({'detail': '不可刪除目前登入帳號'}, status=status.HTTP_400_BAD_REQUEST)
        user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    full_name = request.data.get('full_name')
    email = request.data.get('email')
    is_staff = request.data.get('is_staff')
    is_active = request.data.get('is_active')
    password = request.data.get('password')

    if full_name is not None:
        full_name = str(full_name).strip()
        parts = full_name.split(' ', 1) if full_name else ['']
        user.first_name = parts[0]
        user.last_name = parts[1] if len(parts) > 1 else ''

    if email is not None:
        user.email = str(email).strip()

    if is_staff is not None:
        user.is_staff = bool(is_staff)

    if is_active is not None:
        user.is_active = bool(is_active)

    if password:
        user.set_password(password)

    user.save()
    return Response(_user_payload(user), status=status.HTTP_200_OK)


class DeerViewSet(viewsets.ModelViewSet):
    """
    鹿隻管理 API
    list: 獲取所有鹿隻
    create: 新增鹿隻
    retrieve: 獲取單個鹿隻
    update: 更新鹿隻
    destroy: 刪除鹿隻
    search: 搜索鹿隻
    """
    queryset = Deer.objects.all()
    serializer_class = DeerSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['gender', 'farm_name']
    search_fields = ['deer_no', 'name', 'farm_name']
    ordering_fields = ['id', 'deer_no', 'birth_date', 'created_at']
    ordering = ['-created_at']
    
    @action(detail=False, methods=['get'])
    def search(self, request):
        """搜索鹿隻"""
        keyword = request.query_params.get('q', '')
        if keyword:
            queryset = self.queryset.filter(
                Q(deer_no__icontains=keyword) |
                Q(name__icontains=keyword) |
                Q(farm_name__icontains=keyword)
            )
        else:
            queryset = self.queryset
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='bloodline-query')
    def bloodline_query(self, request):
        deer_no = (request.query_params.get('deer_no') or '').strip()
        if not deer_no:
            return Response({'detail': 'deer_no is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            max_depth = int(request.query_params.get('max_depth', 5))
        except ValueError:
            return Response({'detail': 'max_depth must be an integer'}, status=status.HTTP_400_BAD_REQUEST)

        if max_depth < 1:
            max_depth = 1
        if max_depth > 10:
            max_depth = 10

        root = Deer.objects.filter(deer_no=deer_no).first()
        if not root:
            return Response({'detail': f'Deer not found: {deer_no}'}, status=status.HTTP_404_NOT_FOUND)

        def deer_payload(deer_obj):
            return {
                'id': deer_obj.id,
                'deer_no': deer_obj.deer_no,
                'name': deer_obj.name,
                'gender': deer_obj.gender,
                'farm_name': deer_obj.farm_name,
            }

        def build_ancestors(node, depth, seen):
            if depth > max_depth:
                return []

            results = []
            for relation, parent_no in [('father', node.father_no), ('mother', node.mother_no)]:
                parent_no = (parent_no or '').strip()
                if not parent_no:
                    continue

                parent = Deer.objects.filter(deer_no=parent_no).first()
                if not parent:
                    results.append({
                        'relation': relation,
                        'depth': depth,
                        'deer': {
                            'id': None,
                            'deer_no': parent_no,
                            'name': '',
                            'gender': '',
                            'farm_name': '',
                            'missing': True,
                        },
                        'children': [],
                    })
                    continue

                if parent.deer_no in seen:
                    results.append({
                        'relation': relation,
                        'depth': depth,
                        'deer': {**deer_payload(parent), 'cycle': True},
                        'children': [],
                    })
                    continue

                next_seen = set(seen)
                next_seen.add(parent.deer_no)
                results.append({
                    'relation': relation,
                    'depth': depth,
                    'deer': deer_payload(parent),
                    'children': build_ancestors(parent, depth + 1, next_seen),
                })

            return results

        def build_descendants(current_no, depth, seen):
            if depth > max_depth:
                return []

            children = Deer.objects.filter(Q(father_no=current_no) | Q(mother_no=current_no)).order_by('deer_no')
            results = []
            for child in children:
                relations = []
                if child.father_no == current_no:
                    relations.append('father')
                if child.mother_no == current_no:
                    relations.append('mother')

                relation = '/'.join(relations) if relations else 'unknown'

                if child.deer_no in seen:
                    results.append({
                        'relation': relation,
                        'depth': depth,
                        'deer': {**deer_payload(child), 'cycle': True},
                        'children': [],
                    })
                    continue

                next_seen = set(seen)
                next_seen.add(child.deer_no)
                results.append({
                    'relation': relation,
                    'depth': depth,
                    'deer': deer_payload(child),
                    'children': build_descendants(child.deer_no, depth + 1, next_seen),
                })

            return results

        return Response({
            'root': deer_payload(root),
            'ancestors': build_ancestors(root, 1, {root.deer_no}),
            'descendants': build_descendants(root.deer_no, 1, {root.deer_no}),
            'max_depth': max_depth,
        })


class ProductViewSet(viewsets.ModelViewSet):
    """
    產品管理 API
    """
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category']
    search_fields = ['product_no', 'name']
    ordering_fields = ['id', 'product_no', 'unit_price', 'stock_quantity', 'created_at']
    ordering = ['-created_at']
    
    @action(detail=False, methods=['get'])
    def by_category(self, request):
        """按分類獲取產品"""
        category = request.query_params.get('category', '')
        if category:
            queryset = self.queryset.filter(category=category)
        else:
            queryset = self.queryset
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class CustomerViewSet(viewsets.ModelViewSet):
    """
    客戶管理 API
    """
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'phone', 'address']
    ordering_fields = ['id', 'name', 'created_at']
    ordering = ['-created_at']
    
    @action(detail=False, methods=['get'])
    def search(self, request):
        """搜索客戶"""
        keyword = request.query_params.get('q', '')
        if keyword:
            queryset = self.queryset.filter(
                Q(name__icontains=keyword) |
                Q(phone__icontains=keyword) |
                Q(address__icontains=keyword)
            )
        else:
            queryset = self.queryset
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class SaleViewSet(viewsets.ModelViewSet):
    """
    銷售訂單管理 API
    """
    queryset = Sale.objects.all().prefetch_related('items')
    serializer_class = SaleSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'customer']
    search_fields = ['sale_no', 'customer__name']
    ordering_fields = ['id', 'sale_no', 'sale_date', 'total_amount', 'created_at']
    ordering = ['-created_at']
    
    def perform_create(self, serializer):
        """創建銷售訂單時自動生成編號"""
        instance = serializer.save()
        if not instance.sale_no:
            instance.sale_no = f"SALE{instance.id:06d}"
            instance.save()
    
    @action(detail=True, methods=['get'])
    def items(self, request, pk=None):
        """獲取銷售訂單中的項目"""
        sale = self.get_object()
        items = sale.items.all()
        serializer = SaleItemSerializer(items, many=True)
        return Response(serializer.data)


class BloodlineViewSet(viewsets.ModelViewSet):
    """
    血統記錄管理 API
    """
    queryset = Bloodline.objects.all()
    serializer_class = BloodlineSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['deer1', 'deer2']
    search_fields = ['deer1__deer_no', 'deer2__deer_no', 'relationship']
    ordering = ['-created_at']


class HarvestRecordViewSet(viewsets.ModelViewSet):
    """
    採收記錄管理 API
    """
    queryset = HarvestRecord.objects.select_related('deer').all()
    serializer_class = HarvestRecordSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['item_type', 'deer', 'harvest_date']
    search_fields = ['deer__deer_no', 'deer__name', 'note']
    ordering_fields = ['id', 'harvest_date', 'total_amount', 'created_at']
    ordering = ['-harvest_date', '-created_at']
