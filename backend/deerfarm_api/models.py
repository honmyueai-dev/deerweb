from django.db import models
from django.core.validators import URLValidator
from datetime import date
from .calendar_utils import get_calendar_info


class Deer(models.Model):
    """鹿隻模型"""
    GENDER_CHOICES = [
        ('M', '公鹿'),
        ('F', '母鹿'),
    ]
    
    deer_no = models.CharField('鹿編號', max_length=50, unique=True, db_index=True)
    name = models.CharField('鹿隻名稱', max_length=100, blank=True)
    farm_name = models.CharField('牧場名稱', max_length=100, blank=True)
    gender = models.CharField('性別', max_length=1, choices=GENDER_CHOICES, default='M')
    birth_date = models.DateField('出生日期', null=True, blank=True)
    birth_lunar = models.CharField('出生農曆', max_length=50, blank=True)
    birth_solar_term = models.CharField('出生節氣', max_length=20, blank=True)
    father_no = models.CharField('父親編號', max_length=50, blank=True)
    mother_no = models.CharField('母親編號', max_length=50, blank=True)
    note = models.TextField('備註', blank=True)
    deer_photo = models.ImageField('照片', upload_to='deer_photos/', null=True, blank=True)
    created_at = models.DateTimeField('建立時間', auto_now_add=True)
    updated_at = models.DateTimeField('更新時間', auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = '鹿隻'
        verbose_name_plural = '鹿隻管理'
        indexes = [
            models.Index(fields=['deer_no']),
            models.Index(fields=['farm_name']),
        ]
    
    def __str__(self):
        return f"{self.deer_no} - {self.name}"

    def save(self, *args, **kwargs):
        if self.birth_date:
            calendar_info = get_calendar_info(self.birth_date)
            self.birth_lunar = calendar_info['lunar_date']
            self.birth_solar_term = calendar_info['solar_term']
        else:
            self.birth_lunar = ''
            self.birth_solar_term = ''
        super().save(*args, **kwargs)
    
    @property
    def age(self):
        """計算年齡"""
        if not self.birth_date:
            return None
        today = date.today()
        return (today - self.birth_date).days // 365


class Product(models.Model):
    """產品模型"""
    CATEGORY_CHOICES = [
        ('鹿茸', '鹿茸'),
        ('鹿血', '鹿血'),
        ('鹿肉', '鹿肉'),
        ('鹿副產品', '鹿副產品'),
        ('其他', '其他'),
    ]
    
    product_no = models.CharField('產品編號', max_length=50, unique=True, db_index=True)
    name = models.CharField('產品名稱', max_length=100)
    category = models.CharField('分類', max_length=20, choices=CATEGORY_CHOICES, default='其他')
    specification = models.CharField('規格', max_length=100, blank=True)
    unit_price = models.DecimalField('單價', max_digits=10, decimal_places=2, default=0)
    stock_quantity = models.IntegerField('庫存量', default=0)
    note = models.TextField('備註', blank=True)
    product_photo = models.ImageField('產品照片', upload_to='product_photos/', null=True, blank=True)
    created_at = models.DateTimeField('建立時間', auto_now_add=True)
    updated_at = models.DateTimeField('更新時間', auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = '產品'
        verbose_name_plural = '產品管理'
        indexes = [
            models.Index(fields=['product_no']),
            models.Index(fields=['category']),
        ]
    
    def __str__(self):
        return f"{self.product_no} - {self.name}"


class Customer(models.Model):
    """客戶模型"""
    name = models.CharField('客戶姓名', max_length=100, db_index=True)
    phone = models.CharField('聯絡電話', max_length=20, blank=True)
    email = models.EmailField('Email', blank=True)
    line_id = models.CharField('LINE ID', max_length=100, blank=True)
    address = models.TextField('地址', blank=True)
    notice = models.TextField('備註', blank=True)
    customer_photo = models.ImageField('客戶照片', upload_to='customer_photos/', null=True, blank=True)
    created_at = models.DateTimeField('建立時間', auto_now_add=True)
    updated_at = models.DateTimeField('更新時間', auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = '客戶'
        verbose_name_plural = '客戶管理'
        indexes = [
            models.Index(fields=['name']),
            models.Index(fields=['phone']),
        ]
    
    def __str__(self):
        return self.name


class Sale(models.Model):
    """銷售訂單模型"""
    STATUS_CHOICES = [
        ('pending', '待處理'),
        ('processing', '處理中'),
        ('completed', '已完成'),
        ('cancelled', '已取消'),
    ]
    
    sale_no = models.CharField('銷售編號', max_length=50, unique=True, db_index=True)
    customer = models.ForeignKey(Customer, on_delete=models.PROTECT, verbose_name='客戶')
    sale_date = models.DateField('銷售日期', default=date.today)
    sale_lunar = models.CharField('銷售農曆', max_length=50, blank=True)
    sale_solar_term = models.CharField('銷售節氣', max_length=20, blank=True)
    total_amount = models.DecimalField('總金額', max_digits=12, decimal_places=2, default=0)
    status = models.CharField('狀態', max_length=20, choices=STATUS_CHOICES, default='pending')
    note = models.TextField('備註', blank=True)
    sale_photo = models.ImageField('訂單照片', upload_to='sale_photos/', null=True, blank=True)
    created_at = models.DateTimeField('建立時間', auto_now_add=True)
    updated_at = models.DateTimeField('更新時間', auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = '銷售訂單'
        verbose_name_plural = '銷售訂單管理'
        indexes = [
            models.Index(fields=['sale_no']),
            models.Index(fields=['sale_date']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self):
        return f"{self.sale_no} - {self.customer.name}"

    def save(self, *args, **kwargs):
        if self.sale_date:
            calendar_info = get_calendar_info(self.sale_date)
            self.sale_lunar = calendar_info['lunar_date']
            self.sale_solar_term = calendar_info['solar_term']
        else:
            self.sale_lunar = ''
            self.sale_solar_term = ''
        super().save(*args, **kwargs)


class SaleItem(models.Model):
    """銷售項目模型"""
    sale = models.ForeignKey(Sale, on_delete=models.CASCADE, related_name='items', verbose_name='銷售訂單')
    product = models.ForeignKey(Product, on_delete=models.PROTECT, verbose_name='產品')
    quantity = models.IntegerField('數量', default=1)
    unit_price = models.DecimalField('單價', max_digits=10, decimal_places=2)
    subtotal = models.DecimalField('小計', max_digits=12, decimal_places=2)
    created_at = models.DateTimeField('建立時間', auto_now_add=True)
    
    class Meta:
        verbose_name = '銷售項目'
        verbose_name_plural = '銷售項目管理'
    
    def __str__(self):
        return f"{self.sale.sale_no} - {self.product.name}"


class Bloodline(models.Model):
    """血統記錄模型"""
    deer1 = models.ForeignKey(Deer, on_delete=models.CASCADE, related_name='bloodline_as_deer1', verbose_name='鹿隻一')
    deer2 = models.ForeignKey(Deer, on_delete=models.CASCADE, related_name='bloodline_as_deer2', verbose_name='鹿隻二')
    relationship = models.CharField('關係', max_length=50)
    note = models.TextField('備註', blank=True)
    bloodline_photo = models.ImageField('血統照片', upload_to='bloodline_photos/', null=True, blank=True)
    created_at = models.DateTimeField('建立時間', auto_now_add=True)
    updated_at = models.DateTimeField('更新時間', auto_now=True)
    
    class Meta:
        verbose_name = '血統記錄'
        verbose_name_plural = '血統管理'
    
    def __str__(self):
        return f"{self.deer1.deer_no} - {self.deer2.deer_no}: {self.relationship}"


class HarvestRecord(models.Model):
    """採收記錄模型"""
    ITEM_TYPE_CHOICES = [
        ('antler', '鹿茸'),
        ('blood', '鹿血'),
        ('milk', '鹿乳'),
        ('other', '其他'),
    ]

    deer = models.ForeignKey(Deer, on_delete=models.PROTECT, related_name='harvest_records', verbose_name='鹿隻')
    customer = models.ForeignKey('Customer', on_delete=models.PROTECT, related_name='harvest_records', verbose_name='採收客戶', null=True, blank=True)
    harvest_date = models.DateField('採收日期')
    harvest_lunar = models.CharField('採收農曆', max_length=50, blank=True)
    harvest_solar_term = models.CharField('採收節氣', max_length=20, blank=True)
    item_type = models.CharField('採收項目', max_length=20, choices=ITEM_TYPE_CHOICES, default='antler')
    quantity = models.DecimalField('數量', max_digits=10, decimal_places=2, default=0)
    unit = models.CharField('單位', max_length=20, default='g')
    unit_price = models.DecimalField('單價', max_digits=10, decimal_places=2, default=0)
    total_amount = models.DecimalField('總金額', max_digits=12, decimal_places=2, default=0)
    note = models.TextField('備註', blank=True)
    harvest_photo = models.ImageField('採收照片', upload_to='harvest_photos/', null=True, blank=True)
    created_at = models.DateTimeField('建立時間', auto_now_add=True)
    updated_at = models.DateTimeField('更新時間', auto_now=True)

    class Meta:
        ordering = ['-harvest_date', '-created_at']
        verbose_name = '採收記錄'
        verbose_name_plural = '採收記錄管理'
        indexes = [
            models.Index(fields=['harvest_date']),
            models.Index(fields=['item_type']),
        ]

    def save(self, *args, **kwargs):
        self.total_amount = self.quantity * self.unit_price
        if self.harvest_date:
            calendar_info = get_calendar_info(self.harvest_date)
            self.harvest_lunar = calendar_info['lunar_date']
            self.harvest_solar_term = calendar_info['solar_term']
        else:
            self.harvest_lunar = ''
            self.harvest_solar_term = ''
        super().save(*args, **kwargs)

    def __str__(self):
        customer_name = self.customer.name if self.customer else '未指定客戶'
        return f"{self.deer.deer_no} - {customer_name} - {self.get_item_type_display()} ({self.harvest_date})"
