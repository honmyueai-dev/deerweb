from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('deerfarm_api', '0005_harvest_customer'),
    ]

    operations = [
        migrations.AddField(
            model_name='customer',
            name='email',
            field=models.EmailField(blank=True, max_length=254, verbose_name='Email'),
        ),
        migrations.AddField(
            model_name='customer',
            name='line_id',
            field=models.CharField(blank=True, max_length=100, verbose_name='LINE ID'),
        ),
    ]
