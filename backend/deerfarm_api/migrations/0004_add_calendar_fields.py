from datetime import date

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('deerfarm_api', '0003_add_photo_fields'),
    ]

    operations = [
        migrations.AddField(
            model_name='deer',
            name='birth_lunar',
            field=models.CharField(blank=True, max_length=50, verbose_name='出生農曆'),
        ),
        migrations.AddField(
            model_name='deer',
            name='birth_solar_term',
            field=models.CharField(blank=True, max_length=20, verbose_name='出生節氣'),
        ),
        migrations.AddField(
            model_name='harvestrecord',
            name='harvest_lunar',
            field=models.CharField(blank=True, max_length=50, verbose_name='採收農曆'),
        ),
        migrations.AddField(
            model_name='harvestrecord',
            name='harvest_solar_term',
            field=models.CharField(blank=True, max_length=20, verbose_name='採收節氣'),
        ),
        migrations.AddField(
            model_name='sale',
            name='sale_lunar',
            field=models.CharField(blank=True, max_length=50, verbose_name='銷售農曆'),
        ),
        migrations.AddField(
            model_name='sale',
            name='sale_solar_term',
            field=models.CharField(blank=True, max_length=20, verbose_name='銷售節氣'),
        ),
        migrations.AlterField(
            model_name='sale',
            name='sale_date',
            field=models.DateField(default=date.today, verbose_name='銷售日期'),
        ),
    ]
