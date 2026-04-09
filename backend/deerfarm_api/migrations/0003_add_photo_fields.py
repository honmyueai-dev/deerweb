from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('deerfarm_api', '0002_harvestrecord'),
    ]

    operations = [
        migrations.AddField(
            model_name='bloodline',
            name='bloodline_photo',
            field=models.ImageField(blank=True, null=True, upload_to='bloodline_photos/', verbose_name='血統照片'),
        ),
        migrations.AddField(
            model_name='customer',
            name='customer_photo',
            field=models.ImageField(blank=True, null=True, upload_to='customer_photos/', verbose_name='客戶照片'),
        ),
        migrations.AddField(
            model_name='harvestrecord',
            name='harvest_photo',
            field=models.ImageField(blank=True, null=True, upload_to='harvest_photos/', verbose_name='採收照片'),
        ),
        migrations.AddField(
            model_name='product',
            name='product_photo',
            field=models.ImageField(blank=True, null=True, upload_to='product_photos/', verbose_name='產品照片'),
        ),
        migrations.AddField(
            model_name='sale',
            name='sale_photo',
            field=models.ImageField(blank=True, null=True, upload_to='sale_photos/', verbose_name='訂單照片'),
        ),
    ]
