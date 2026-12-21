"""Load all domain mappings for SQLAlchemy and Alembic."""

from app.modules.checkins.models import DailyCheckIn
from app.modules.goals.models import Goal
from app.modules.habits.models import Habit, HabitLog
from app.modules.meals.models import Meal
from app.modules.tasks.models import Task
from app.modules.users.models import User

__all__ = ["Task", "Habit", "Meal", "Goal", "DailyCheckIn", "User", "HabitLog"]
