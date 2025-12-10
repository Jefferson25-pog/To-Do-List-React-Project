# todolistbackend/serializers.py
from rest_framework import serializers
from rest_framework.validators import UniqueValidator
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from .models import ToDoList, Task


class SignUpSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(
        required=True,
        validators=[UniqueValidator(queryset=User.objects.all())]
    )
    password = serializers.CharField(
        write_only=True, required=True, validators=[validate_password]
    )
    password2 = serializers.CharField(write_only=True, required=True)
    
    class Meta:
        model = User
        fields = ('username', 'password', 'password2', 'email', 'first_name', 'last_name')
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create(
            username=validated_data['username'],
            email=validated_data['email'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', '')
        )
        user.set_password(validated_data['password'])
        user.save()
        return user


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ['id', 'todo_list', 'title', 'description', 'completed', 'created_at', 'updated_at']
        read_only_fields = ('todo_list', 'created_at', 'updated_at')


class ToDoSerializer(serializers.ModelSerializer):
    tasks = TaskSerializer(many=True, read_only=True)
    status = serializers.ReadOnlyField()
    completed_tasks_count = serializers.ReadOnlyField()
    total_tasks_count = serializers.ReadOnlyField()
    
    class Meta:
        model = ToDoList
        fields = '__all__'
        read_only_fields = ('user', 'created_at', 'updated_at')